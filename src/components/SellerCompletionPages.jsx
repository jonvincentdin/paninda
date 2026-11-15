import {useRef,useState} from "react";
import {Alert,App,Button,Empty,Form,Image,Input,InputNumber,List,Select,Space,Switch,Tag} from "antd";
import {ArrowRightOutlined,PlusOutlined,ShopOutlined,UploadOutlined} from "@ant-design/icons";
import {PageHead} from "./CompletionPages.jsx";

const lifecycleOf=store=>store?.lifecycle||"published";
const canEdit=role=>role==="Owner"||role==="Manager";

function Shops({navigate,stores,activeStoreId,onStoreChange,role}) {
  const managed=stores.filter(s=>s.sellerId==="seller-1");
  return <div className="pn-completion"><PageHead title="Your shops" description="Choose the store you want to manage. Each store keeps its own catalog and reservation queue." actions={<Button type="primary" icon={<PlusOutlined/>} onClick={()=>navigate("seller/add-store")}>Create shop</Button>}/>
    {managed.length?<div className="pn-completion-grid">{managed.map(store=><section className="pn-completion-panel" key={store.id}><div className="pn-completion-shop-icon"><ShopOutlined/></div><h2>{store.name}</h2><p>{store.area} · {role}</p><Space><Tag color={lifecycleOf(store)==="published"?"green":lifecycleOf(store)==="draft"?"gold":"default"}>{lifecycleOf(store)}</Tag>{store.id===activeStoreId&&<Tag>Selected</Tag>}</Space><p>{store.description}</p><Space wrap><Button type="primary" onClick={()=>{onStoreChange(store.id);navigate("seller/home")}}>Open shop</Button><Button onClick={()=>{onStoreChange(store.id);navigate("seller/shop-lifecycle")}}>Manage status <ArrowRightOutlined/></Button></Space></section>)}</div>:<div className="pn-completion-panel"><Empty description="You do not belong to a shop yet"/><p>Create your first shop to start a store workspace.</p><Button type="primary" onClick={()=>navigate("seller/add-store")}>Create your first shop</Button></div>}
    <Button type="link" onClick={()=>navigate("home")}>Switch to customer</Button>
  </div>;
}

function Lifecycle({store,role,setStores,navigate}) {
  const {message,modal}=App.useApp();
  const state=lifecycleOf(store);
  const set=next=>{setStores(prev=>prev.map(s=>s.id===store.id?{...s,lifecycle:next}:s));message.success(`Shop ${next} in this session.`)};
  const confirm=(next,title,content)=>modal.confirm({title,content,okText:next==="archived"?"Archive shop":next==="draft"?"Confirm":"Publish shop",okButtonProps:next==="archived"?{danger:true}:{},onOk:()=>set(next)});
  return <div className="pn-completion"><PageHead title="Shop status" description={`${store.name} · ${role}`} actions={<Button onClick={()=>navigate("seller/shops")}>All shops</Button>}/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><Tag color={state==="published"?"green":state==="draft"?"gold":"default"}>{state}</Tag><h2>{store.name}</h2><p>{state==="published"?"Customers can find this shop.":state==="draft"?"Only your team can see this draft shop.":"This archived shop is hidden from customers. Its history remains available."}</p><Space wrap>{state==="draft"&&<Button type="primary" disabled={role!=="Owner"} onClick={()=>confirm("published","Publish this shop?","The customer store page will become visible in this session.")}>Publish shop</Button>}{state==="published"&&<Button disabled={role!=="Owner"} onClick={()=>confirm("draft","Unpublish this shop?","Customers will no longer see it.")}>Unpublish shop</Button>}{state!=="archived"&&<Button danger disabled={role!=="Owner"} onClick={()=>confirm("archived","Archive this shop?","Customers will no longer see this shop. Its history stays available.")}>Archive shop</Button>}{state==="archived"&&<Button type="primary" disabled={role!=="Owner"} onClick={()=>confirm("draft","Restore as draft?","The shop remains private until it is published again.")}>Restore as draft</Button>}</Space></section>
      <section className="pn-completion-panel"><h2>Store workspace</h2><p>Shop details, team, and stock history remain available to its members. Archived workspaces are read only until an owner restores them as a draft.</p><Space wrap><Button onClick={()=>navigate("seller/details")}>{state==="archived"?"View shop details":"Edit shop details"}</Button><Button onClick={()=>navigate("seller/history")}>View history</Button>{state==="published"&&<Button onClick={()=>navigate(`stores/${store.id}`)}>View customer page</Button>}</Space></section></div>
  </div>;
}

function Attach({store,stores,products,setProducts,navigate,role}) {
  const {message}=App.useApp();
  const [query,setQuery]=useState(""),[selected,setSelected]=useState(null),[price,setPrice]=useState(null),[listed,setListed]=useState(true);
  const candidates=products.filter(p=>p.storeId!==store.id&&p.listed&&`${p.name} ${p.id} ${p.code}`.toLowerCase().includes(query.toLowerCase()));
  const attach=()=>{if(!selected||!price||price<=0){message.error("Choose a product and enter a valid shop price.");return}if(products.some(p=>p.storeId===store.id&&(p.catalogId||p.id)===(selected.catalogId||selected.id))){message.error("This product is already listed in this shop.");return}setProducts(prev=>[...prev,{...selected,id:`p-${crypto.randomUUID()}`,storeId:store.id,catalogId:selected.catalogId||selected.id,catalogOwnerStoreId:selected.catalogOwnerStoreId||selected.storeId,price,stock:0,listed}]);message.success("Catalog product attached to this shop.");navigate("seller/inventory")};
  return <div className="pn-completion"><PageHead title="Add an existing catalog product" description={`Choose a catalog identity, then set ${store.name}’s own price and availability.`}/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Find a product</h2><Input aria-label="Search catalog or product ID" placeholder="Product name or ID" value={query} onChange={e=>setQuery(e.target.value)} allowClear/><List dataSource={candidates} locale={{emptyText:<Empty description="No catalog product matches"/>}} renderItem={p=><List.Item actions={[<Button key="select" type={selected?.id===p.id?"primary":"default"} onClick={()=>{setSelected(p);setPrice(p.price)}}>Select</Button>]}><List.Item.Meta title={p.name} description={`${p.id} · ${stores.find(s=>s.id===p.catalogOwnerStoreId||p.storeId)?.name||"Catalog"}`}/></List.Item>}/></section>
      <section className="pn-completion-panel"><h2>Shop offering</h2>{selected?<><p>{selected.name} · {selected.unit}</p><Form layout="vertical" onFinish={attach}><Form.Item label="Your shop price (PHP)" required><InputNumber min={0.01} precision={2} style={{width:"100%"}} value={price} onChange={setPrice}/></Form.Item><Form.Item label="Listing visibility"><Switch checked={listed} onChange={setListed}/></Form.Item><p className="pn-fine">Stock starts at zero. Attaching this identity does not grant catalog metadata ownership.</p><Button type="primary" htmlType="submit" disabled={!canEdit(role)}>Attach product</Button></Form></>:<Empty description="Select a catalog product"/>}<Button onClick={()=>navigate("seller/inventory")}>Cancel</Button></section></div>
  </div>;
}

function Listing({product,store,role,setProducts,navigate}) {
  const [price,setPrice]=useState(product?.price),[listed,setListed]=useState(product?.listed),[available,setAvailable]=useState(product?.available??product?.stock>0);
  const {message}=App.useApp();
  if(!product||product.storeId!==store.id)return <Empty description="This listing is unavailable in the selected shop"/>;
  return <div className="pn-completion"><PageHead title="Shop offering" description={`${product.name} · ${store.name}`}/><div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Catalog identity</h2><p>{product.name} · {product.category} · {product.unit}</p><p>Product ID {product.catalogId||product.id}</p><Tag>{product.catalogOwnerStoreId&&product.catalogOwnerStoreId!==store.id?"Shared catalog · owned by Garden Mart":"Catalog identity owned by this shop"}</Tag><Space wrap><Button onClick={()=>navigate(`seller/identifiers/${product.id}`)}>Product identifiers</Button><Button onClick={()=>navigate(`seller/photos/${product.id}`)}>Reference photos</Button></Space></section><section className="pn-completion-panel"><h2>This shop’s offering</h2><p>Price, listing publication, and temporary availability are separate shop-scoped fields.</p><Form layout="vertical" onFinish={()=>{setProducts(prev=>prev.map(p=>p.id===product.id?{...p,price,listed,available}:p));message.success("Offering updated.")}}><Form.Item label="Shop price (PHP)" required><InputNumber min={0.01} precision={2} value={price} onChange={setPrice} style={{width:"100%"}}/></Form.Item><Form.Item label="Listing visibility" extra="Controls whether this shop publishes the offering."><Switch checked={listed} onChange={setListed}/></Form.Item><Form.Item label="Availability" extra="Temporarily mark the published offering available or unavailable."><Switch checked={available} onChange={setAvailable}/></Form.Item><Button type="primary" htmlType="submit" disabled={!canEdit(role)||!price}>Save offering</Button></Form></section></div></div>;
}

function Identifiers({product,completion,update,navigate,role}) {
  const {message,modal}=App.useApp();
  const [type,setType]=useState("Barcode"),[value,setValue]=useState("");
  if(!product)return <Empty description="Product unavailable"/>;
  const items=completion.identifiers[product.id]||[{type:"Product code",value:product.code}];
  const add=()=>{const clean=value.trim().toUpperCase();if(!/^[A-Z0-9-]{4,32}$/.test(clean)){message.error("Use 4–32 letters, numbers, or hyphens.");return}if(Object.values(completion.identifiers).flat().some(i=>i.value===clean)||items.some(i=>i.value===clean)){message.error("That identifier is already in use.");return}update({identifiers:{...completion.identifiers,[product.id]:[...items,{type,value:clean}]}});setValue("")};
  return <div className="pn-completion"><PageHead title="Product identifiers" description={`${product.name} · Catalog-owner codes for this product.`}/>{!canEdit(role)&&<Alert type="info" showIcon title="Catalog metadata is read only" description="This identity is owned by Garden Mart. Shop A can edit only its own offering."/>}<div className="pn-completion-panel"><List dataSource={items} renderItem={item=><List.Item actions={[<Button key="remove" danger disabled={!canEdit(role)} onClick={()=>modal.confirm({title:"Remove this identifier?",onOk:()=>update({identifiers:{...completion.identifiers,[product.id]:items.filter(i=>i.value!==item.value)}})})}>Remove identifier</Button>]}><List.Item.Meta title={item.value} description={item.type}/></List.Item>}/><Space wrap><Select aria-label="Identifier type" value={type} onChange={setType} options={["Barcode","Product QR","SKU","PLU"].map(value=>({label:value,value}))}/><Input aria-label="Identifier value" placeholder="e.g. 480000000001" value={value} onChange={e=>setValue(e.target.value)} maxLength={32}/><Button type="primary" disabled={!canEdit(role)} onClick={add}>Add identifier</Button></Space><Button type="link" onClick={()=>navigate(`seller/listing/${product.id}`)}>Back to listing</Button></div></div>;
}

function Photos({product,completion,update,navigate,role}) {
  const input=useRef(null),{message,modal}=App.useApp();
  const photos=completion.photos[product?.id]||[];
  if(!product)return <Empty description="Product unavailable"/>;
  const pick=event=>{const files=[...event.target.files];event.target.value="";if(photos.length+files.length>8){message.error("Add up to 8 reference photos.");return}if(files.some(f=>!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>5*1024*1024)){message.error("Choose JPEG, PNG, or WebP images up to 5 MB.");return}const next=files.map(file=>({id:crypto.randomUUID(),name:file.name,url:URL.createObjectURL(file),state:"Selected"}));update({photos:{...completion.photos,[product.id]:[...photos,...next]}})};
  const save=id=>{update({photos:{...completion.photos,[product.id]:photos.map(p=>p.id===id?{...p,state:"Ready"}:p)}});message.success("Reference photo saved.")};
  return <div className="pn-completion"><PageHead title="Reference photos" description={`${product.name} · Add up to 8 reference photos for this product.`}/><Alert type="info" showIcon title={canEdit(role)?"Reference photos":"Catalog photos are read only"} description={canEdit(role)?"Use clear JPEG, PNG, or WebP images up to 5 MB each.":"This catalog identity belongs to another shop. Staff and non-owner shops cannot change its reference photos."}/>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={pick}/><Button icon={<UploadOutlined/>} disabled={!canEdit(role)||photos.length>=8} onClick={()=>input.current?.click()}>Choose photo</Button><span className="pn-fine"> {photos.length}/8 selected</span>
    {photos.length?<div className="pn-completion-photo-grid">{photos.map(p=><section className="pn-completion-panel" key={p.id}><Image src={p.url} alt={`Reference for ${product.name}`} width="100%" height={160} style={{objectFit:"cover"}}/><strong>{p.name}</strong><Tag>{p.state}</Tag><Space wrap>{p.state==="Selected"&&<Button onClick={()=>save(p.id)}>Save reference photo</Button>}<Button danger onClick={()=>modal.confirm({title:"Remove this photo?",onOk:()=>{URL.revokeObjectURL(p.url);update({photos:{...completion.photos,[product.id]:photos.filter(x=>x.id!==p.id)}})}})}>Remove photo</Button></Space></section>)}</div>:<Empty description="No reference photos yet"/>}<Button type="link" onClick={()=>navigate(`seller/listing/${product.id}`)}>Back to listing</Button>
  </div>;
}

function Ownership({team,setTeam,update,navigate,role,store}) {
  const [target,setTarget]=useState(null),[review,setReview]=useState(false);
  const {message}=App.useApp();
  const members=team.filter(m=>m.storeIds?.includes(store.id));
  const owner=members.find(m=>(m.storeRoles?.[store.id]||m.role)==="Owner");
  const eligible=members.filter(m=>m.id!==owner?.id);
  const transfer=()=>{if(!target)return;setTeam(prev=>prev.map(m=>m.id===target?{...m,storeRoles:{...m.storeRoles,[store.id]:"Owner"}}:m.id===owner?.id?{...m,storeRoles:{...m.storeRoles,[store.id]:"Manager"}}:m));update({persona:"Manager"});setReview(false);message.success("Shop ownership updated.")};
  return <div className="pn-completion"><PageHead title="Transfer ownership" description={`${store.name} · Choose only a current member of this shop.`}/>
    <div className="pn-completion-panel"><p>The current owner becomes Manager for this shop only. Other shop memberships stay unchanged.</p><Select aria-label="New owner" style={{minWidth:280}} placeholder="Choose a current shop member" value={target} onChange={setTarget} options={eligible.map(m=>({label:`${m.name} · ${m.storeRoles?.[store.id]||m.role}`,value:m.id}))}/>{review&&target&&<Alert type="warning" showIcon title="Review transfer" description={`${eligible.find(m=>m.id===target)?.name} becomes Owner of ${store.name}. ${owner?.name} becomes Manager of this shop.`} style={{marginTop:16}}/>}<Space wrap className="pn-completion-actions"><Button onClick={()=>setReview(true)} disabled={role!=="Owner"||!target}>Review transfer</Button>{review&&<Button type="primary" onClick={transfer}>Confirm transfer</Button>}<Button onClick={()=>navigate("seller/team")}>Cancel</Button></Space></div>
  </div>;
}

function PaymentSettingsPreview({store}) {
  const configured = store.id === "s1";
  return <div className="pn-completion"><PageHead title="Payment QR" description={`${store.name} · Shop payment settings.`}/><div className="pn-completion-grid"><section className="pn-completion-panel"><Tag color={configured?"green":"gold"}>{configured?"Configured":"Not configured"}</Tag><h2>{configured?"Payment QR":"No payment QR configured"}</h2>{configured?<div className="pn-payment-qr" role="img" aria-label="Payment QR"><strong>Payment QR</strong><span>PAYMENT QR</span></div>:<Empty description="Customers see cash at pickup until this shop has a payment QR"/>}<p>{configured?"Customers can use this QR for accepted reservations.":"Garden Mart does not reuse another shop’s QR."}</p></section><section className="pn-completion-panel"><h2>Manage QR</h2><p>Replace or remove the payment QR for this shop.</p><Space wrap><Button disabled={!configured}>Replace QR</Button><Button danger disabled={!configured}>Remove QR</Button></Space></section></div></div>;
}

export default function SellerCompletionPages({page,navigate,completion,update,stores,setStores,products,setProducts,team,setTeam,activeStoreId,onStoreChange}) {
  const store=stores.find(s=>s.id===activeStoreId&&s.sellerId==="seller-1")||stores.find(s=>s.sellerId==="seller-1");
  const role=completion.persona==="Manager"||completion.persona==="Staff"?completion.persona:"Owner";
  const workspaceRole=lifecycleOf(store)==="archived"?"Archived":role;
  const id=page.split("/")[2], product=products.find(p=>p.id===id&&p.storeId===store?.id);
  const catalogRole=product?.catalogOwnerStoreId&&product.catalogOwnerStoreId!==store?.id?"Catalog read only":workspaceRole;
  if(page==="seller/shops")return <Shops navigate={navigate} stores={completion.persona==="First shop"?[]:stores} activeStoreId={activeStoreId} onStoreChange={onStoreChange} role={role}/>;
  if(!store)return <Empty description="You do not belong to a shop yet"/>;
  if(page==="seller/shop-lifecycle")return <Lifecycle store={store} role={role} setStores={setStores} navigate={navigate}/>;
  if(page==="seller/payments")return <PaymentSettingsPreview store={store}/>;
  if(page==="seller/attach-product")return <Attach store={store} stores={stores} products={products} setProducts={setProducts} navigate={navigate} role={workspaceRole}/>;
  if(page.startsWith("seller/listing/"))return <Listing product={product} store={store} role={workspaceRole} setProducts={setProducts} navigate={navigate}/>;
  if(page.startsWith("seller/identifiers/"))return <Identifiers product={product} completion={completion} update={update} navigate={navigate} role={catalogRole}/>;
  if(page.startsWith("seller/photos/"))return <Photos product={product} completion={completion} update={update} navigate={navigate} role={catalogRole}/>;
  return <Ownership team={team} setTeam={setTeam} update={update} navigate={navigate} role={workspaceRole} store={store}/>;
}
