# Product photo search service

PaddleClas PP-ShiTuV2 main-body detector and PPLCNetV2 embeddings identify the
centered product against **every permitted stored reference photo**. This is
catalog retrieval, not an LLM. No generated product descriptions or form prefilling.
It returns only `{ "title": "Catalog product title" }`, or `{ "title": null }`
when the gallery is empty, similarity is below 0.65, or the top two products are
within 0.04. Thresholds are initial development settings requiring real-product
evaluation, not a measured accuracy guarantee. NumPy exact cosine search replaces
FAISS for this bounded development gallery; more than 10,000 photo rows returns an
explicit capacity error instead of silently ignoring part of the gallery.

## Storage and authorization

- Save the product manually, then open **Manage product → Photos**.
- Add up to eight photos individually, with different angles/packaging views.
- Server decodes JPEG/PNG/WebP, strips metadata, applies orientation, resizes to
  maximum 1024 px and re-encodes JPEG at 72/62/52/42 quality, shrinking further when
  needed. Saved objects never exceed 160,000 bytes. Originals are not stored.
- Each compressed photo is embedded independently. Product score is its best
  matching photo, so having more photos does not artificially add scores.
- Supabase private `product-photos` Storage holds the compressed originals used
  by this app. Metadata visibility follows product RLS. Embeddings are service-only.
- Upload/delete require a Supabase access token verified through Auth. Only the
  catalog-owning shop's owners/managers may change photos, including a transactional
  permission recheck and eight-photo cap. Staff can use scoped photo search.
- Customer requests match published products. Seller requests include `shop_id`
  and require current membership; only that shop's inventory can match.
- Deletion removes the index entry first. Storage deletion failures are reported
  as cleanup pending; the removed photo cannot match or be newly downloaded.
  Existing signed image URLs expire after 60 seconds.
- Request photos are used in memory only. Access logs are disabled in the launcher.
  Proxy/platform logging and retention must also be configured before hosting.

## Local setup (no Docker or paid model API)

The verified runtime contract is Python 3.11 with PaddlePaddle 2.6.2 CPU. Create
the isolated runtime at `.work/paddle-runtime/python/python.exe` and install
`requirements.txt`. The runtime and model weights are ignored operational assets;
they are not committed or automatically downloaded.

Download and extract the two **official PaddleClas** model archives into
`.work/paddle-models` (or set `PANINDA_PADDLE_MODELS`):

- [Recognition model](https://paddle-imagenet-models-name.bj.bcebos.com/dygraph/rec/models/inference/PP-ShiTuV2/general_PPLCNetV2_base_pretrained_v1.0_infer.tar)
- [Main-body detector](https://paddle-imagenet-models-name.bj.bcebos.com/dygraph/rec/models/inference/picodet_PPLCNet_x2_5_mainbody_lite_v1.0_infer.tar)

The folders must retain their archive names, containing `inference.pdmodel` and
`inference.pdiparams`. Run from the repository root:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-photo-service.ps1
npm.cmd run web
```

Set `VITE_PRODUCT_RECOGNITION_URL=http://127.0.0.1:9411/recognize` in ignored
`.env.local` and restart Vite. The launcher uses existing Supabase
CLI credentials for the dedicated development project, passes backend credentials
only to the Python process environment and binds to loopback. Never put the secret
key in Expo configuration. Stop the printed process ID when finished testing.
Mobile hardware needs a separately secured reachable HTTPS service; the loopback
address is for this computer's browser only.

Tests:

```powershell
.work/paddle-runtime/python/python.exe -m unittest discover -s services/recognition -p "test_*.py" -v
node --test tests/product-photos.test.mjs
```

`scripts/check-photos-hosted.mjs` is opt-in, requires development test credentials
in environment variables, and removes its disposable Auth/DB/Storage fixtures.
Its images are the explicitly synthetic catalog assets, not real seller accuracy
evidence. Normal CI does not download models or use a real Supabase project.

## Hosting

The Vite frontend may be hosted on Vercel. This Python service must run separately on
a Python/container host with the model files and sufficient CPU/RAM. A GPU is not
required by this adapter. Configure `PANINDA_SUPABASE_URL`,
`PANINDA_SUPABASE_PUBLIC_KEY`, `PANINDA_SUPABASE_SECRET_KEY`,
`PANINDA_PADDLE_MODELS`, and comma-separated `PANINDA_PHOTO_ORIGINS` server-side.
Terminate HTTPS, keep secrets in host secrets, restrict CORS to actual app origins,
enforce request limits/timeouts and monitor storage cleanup. The service currently
processes one image operation at a time and applies a global 30 requests/minute
guard; a production deployment needs durable distributed abuse controls and a
dependency/security review. No hosting account, payment, public endpoint or
production deployment is provisioned by this milestone.

If a transport failure occurs after Storage upload, an inaccessible orphan may
remain rather than deleting a potentially committed photo. Reconcile objects with
metadata before deleting orphans; never delete a referenced object. Backend RPCs
make completed-photo retries deduplicate by compressed-content SHA-256.

## Upstream attribution

PaddleClas release/2.6, commit `202ac79a99aa368f2c95cb1871bbc11574f685da`, Apache-2.0:
[repository](https://github.com/PaddlePaddle/PaddleClas),
[license](https://github.com/PaddlePaddle/PaddleClas/blob/release/2.6/LICENSE).
`paddle_engine.py` adapts preprocessing/inference from `predict_rec.py`,
`predict_det.py`, and `inference_general.yaml`; attribution is retained in its header.
Weights remain ignored external runtime assets. No Qwen or Ollama dependency remains.

The upstream Apache-2.0 license is included in `PADDLECLAS-LICENSE`.
