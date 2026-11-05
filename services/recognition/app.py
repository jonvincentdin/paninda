"""PaddleClas photo gallery API. Secrets live only in the service environment."""
import asyncio
import base64
import hashlib
import json
import os
import time
from uuid import UUID, uuid4
import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from images import compress, decode
from paddle_engine import PaddleEngine, MODEL_VERSION, best_match

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
origins = os.environ.get("PANINDA_PHOTO_ORIGINS", "http://127.0.0.1:4173,http://127.0.0.1:4181,http://localhost:8081").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["POST","DELETE","OPTIONS"], allow_headers=["Content-Type","Authorization"])
project = os.environ["PANINDA_SUPABASE_URL"].rstrip("/")
public_key = os.environ["PANINDA_SUPABASE_PUBLIC_KEY"]
secret = os.environ["PANINDA_SUPABASE_SECRET_KEY"]
if not project.startswith("https://") or not secret.startswith("sb_secret_"): raise RuntimeError("Invalid backend configuration")
engine = PaddleEngine(os.environ.get("PANINDA_PADDLE_MODELS", ".work/paddle-models"))
http = httpx.AsyncClient(timeout=30)
work = asyncio.Lock()
recent = []

@app.middleware("http")
async def guard(request, call_next):
    from starlette.responses import JSONResponse
    origin=request.headers.get("origin")
    if origin and origin not in origins: return JSONResponse({"error":"Origin denied"},status_code=403)
    if request.method != "OPTIONS":
        now=time.monotonic()
        recent[:]=[stamp for stamp in recent if now-stamp<60]
        if len(recent)>=30: return JSONResponse({"error":"Please try again shortly"},status_code=429)
        recent.append(now)
    response=await call_next(request)
    response.headers["Cache-Control"]="no-store"
    response.headers["X-Content-Type-Options"]="nosniff"
    return response

async def backend(path, token=None, admin=False, method="GET", **kwargs):
    headers={"apikey":secret if admin else public_key}
    if token and not admin: headers["Authorization"]=token
    headers.update(kwargs.pop("headers",{}))
    result=await http.request(method,project+path,headers=headers,**kwargs)
    return result

def require(result):
    if not result.is_success: raise HTTPException(502,"Storage or database request failed")
    return result.json() if result.content else None

async def actor(request):
    token=request.headers.get("authorization", "")
    if not token.startswith("Bearer "): raise HTTPException(401,"Sign in required")
    response=await backend("/auth/v1/user",token)
    if not response.is_success: raise HTTPException(401,"Sign in required")
    return response.json()["id"],token

async def editable(product,token):
    data=require(await backend("/rest/v1/products",token,params={"id":"eq."+product,"select":"catalog_shop_id"}))
    if not data or not data[0]["catalog_shop_id"]: raise HTTPException(403,"Product unavailable")
    role=require(await backend("/rest/v1/rpc/seller_role",token,method="POST",json={"p_shop_id":data[0]["catalog_shop_id"]}))
    if role not in ("owner","manager"): raise HTTPException(403,"Photo editing requires owner or manager access")

async def body(request):
    if request.headers.get("content-type", "").split(";")[0] != "application/json": raise HTTPException(415,"Use JSON")
    chunks=[];size=0
    async for chunk in request.stream():
        size+=len(chunk)
        if size>8_100_000: raise HTTPException(413,"Photo too large")
        chunks.append(chunk)
    try:
        value=json.loads(b"".join(chunks))
        raw=base64.b64decode(value["image"],validate=True)
        if len(raw)>6_000_000: raise ValueError()
        return value,raw
    except (ValueError,TypeError,KeyError): raise HTTPException(400,"Invalid photo")

def uuid(value):
    try: return str(UUID(value))
    except (ValueError,TypeError,AttributeError): raise HTTPException(400,"Invalid identifier")

async def delete_object(path):
    return await backend("/storage/v1/object/product-photos",admin=True,method="DELETE",json={"prefixes":[path]})

@app.post("/photos/{product_id}")
async def add_photo(product_id:str, request:Request):
    product=uuid(product_id)
    user,token=await actor(request)
    await editable(product,token)
    if work.locked(): raise HTTPException(429,"Image processing is busy")
    async with work:
        _,raw=await body(request)
        try:
            saved,image=await run_in_threadpool(compress,raw)
            embedding=await run_in_threadpool(engine.feature,image)
        except (ValueError,OSError): raise HTTPException(400,"The photo could not be processed")
        digest=hashlib.sha256(saved).hexdigest()
        existing=require(await backend("/rest/v1/product_photos",token,params={"product_id":"eq."+product,"sha256":"eq."+digest,"select":"id,bytes"}))
        if existing: return {"id":existing[0]["id"],"bytes":existing[0]["bytes"],"duplicate":True}
        photo=str(uuid4());path=f"{product}/{photo}.jpg"
        require(await backend("/storage/v1/object/product-photos/"+path,admin=True,method="POST",content=saved,headers={"Content-Type":"image/jpeg","x-upsert":"false"}))
        response=await backend("/rest/v1/rpc/commit_product_photo",admin=True,method="POST",json={"p_actor":user,"p_product":product,"p_photo":photo,"p_hash":digest,"p_bytes":len(saved),"p_width":image.width,"p_height":image.height,"p_embedding":embedding,"p_model":MODEL_VERSION})
        if not response.is_success:
            # Never delete after an unknown transport outcome: the commit may have succeeded.
            await delete_object(path)
            raise HTTPException(409,"Photo was not saved. Check your role and the eight-photo limit, then refresh.")
        committed=response.json()
        if committed!=photo: await delete_object(path)
        return {"id":committed,"bytes":len(saved),"duplicate":committed!=photo}

@app.delete("/photos/{photo_id}")
async def remove_photo(photo_id:str,request:Request):
    photo=uuid(photo_id);user,_=await actor(request)
    response=await backend("/rest/v1/rpc/remove_product_photo",admin=True,method="POST",json={"p_actor":user,"p_photo":photo})
    if not response.is_success: raise HTTPException(403,"Photo could not be removed. Refresh your permissions.")
    path=response.json()
    cleanup=await delete_object(path) if path else None
    # Index row is removed transactionally first, so removed photos cannot match.
    return {"removed":True,"cleanup_pending":cleanup is not None and not cleanup.is_success}

@app.post("/recognize")
async def recognize(request:Request):
    if work.locked(): raise HTTPException(429,"Image processing is busy")
    async with work:
        values,raw=await body(request)
        token=request.headers.get("authorization")
        shop=uuid(values["shop_id"]) if values.get("shop_id") else None
        product_ids=None
        if shop:
            _,token=await actor(request)
            role=require(await backend("/rest/v1/rpc/seller_role",token,method="POST",json={"p_shop_id":shop}))
            if role not in ("owner","manager","staff"): raise HTTPException(403,"Shop unavailable")
            product_ids=set()
            for offset in range(0,10001,1000):
                rows=require(await backend("/rest/v1/shop_products",token,params={"shop_id":"eq."+shop,"select":"product_id","order":"product_id","offset":offset,"limit":1000}))
                product_ids.update(row["product_id"] for row in rows)
                if len(rows)<1000: break
            else: raise HTTPException(503,"Gallery capacity exceeded")
        gallery=[];names={}
        for offset in range(0,10001,1000):
            params={"select":"id,product_id,products!inner(name,is_published)","order":"id","offset":offset,"limit":1000}
            if not shop: params["products.is_published"]="eq.true"
            rows=require(await backend("/rest/v1/product_photos",token,params=params))
            for row in rows:
                if product_ids is None or row["product_id"] in product_ids:
                    gallery.append(row);names[row["product_id"]]=row["products"]["name"]
            if len(rows)<1000: break
        else: raise HTTPException(503,"Gallery capacity exceeded")
        if not gallery: return {"title":None}
        references=[]
        for offset in range(0,len(gallery),100):
            group=gallery[offset:offset+100];ids={row["id"]:row["product_id"] for row in group}
            rows=require(await backend("/rest/v1/product_photo_features",admin=True,params={"photo_id":"in.("+",".join(ids)+")","model_version":"eq."+MODEL_VERSION,"select":"photo_id,embedding"}))
            references.extend({"product_id":ids[row["photo_id"]],"embedding":row["embedding"]} for row in rows)
        try: query=await run_in_threadpool(engine.feature,decode(raw))
        except (ValueError,OSError): raise HTTPException(400,"The photo could not be processed")
        match=best_match(query,references)
        if not match: return {"title":None}
        # Recheck visibility after inference; renamed products return their current title.
        rows=require(await backend("/rest/v1/products",token,params={"id":"eq."+match,"select":"name,is_published"}))
        if shop:
            role=require(await backend("/rest/v1/rpc/seller_role",token,method="POST",json={"p_shop_id":shop}))
            if not role: return {"title":None}
        return {"title":rows[0]["name"] if rows and (shop or rows[0]["is_published"]) else None}
