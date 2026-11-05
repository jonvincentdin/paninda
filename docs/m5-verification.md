# M5 seller inventory and photo search verification

Verified 2026-11-05 on `feat/m5-seller-inventory`, stacked on M4. M6 is not
authorized. This is development milestone evidence, not a production release.

## Implemented behavior

Inventory-first shop workspace, role-controlled shop/team/product management,
manual product creation, listing and availability, immutable stock history,
nonnegative integer stock, revision checks and durable idempotent retries.
Shop QR sharing remains; product barcode scanning and scan-to-create are removed.

Owners/managers can save up to eight reference photos per catalog-owned product.
Each is resized to at most 1024 px and compressed to at most 160,000 bytes as JPEG,
without original image or location metadata. Each compressed photo has its own
PaddleClas PP-ShiTuV2 feature vector. Both customer and seller photo search match
the centered object against permitted existing products, return only a title,
and use similar-name search. Seller results stay scoped to the selected shop.
Qwen3-VL, downloaded weights and the project-local Ollama runtime were removed.

## Automated and hosted evidence

- PASS: formatting, ESLint, strict TypeScript and security lint.
- PASS: 8 Node tests, including PostgreSQL RLS, photo permissions/count/size,
  fuzzy search, seller roles, stock integrity and idempotency; 47 Jest tests.
- PASS: Expo dependency/configuration compatibility and web export.
- PASS: dependency audit at the configured high-severity threshold. There are
  still 1 low and 30 moderate advisories; this is not a clean audit.
- PASS: four Python tests, including real CPU model inference, compression,
  centered-object choice, multiple references and ambiguity rejection.
- PASS: real hosted seller tests, including concurrent stock changes, duplicate
  operation retries, revoked access, ownership transfer and archived shops.
  `.work/m5-hosted/report.json` records fixture cleanup.
- PASS: real hosted photo upload, two independent image embeddings, compressed
  Storage byte sizes, duplicate prevention, private/public visibility, scoped
  recognition and removal. `.work/m5-photos/report.json` at
  `2026-11-05T10:55:45.416Z` records successful cleanup. These use synthetic catalog
  images and do not establish real-product recognition accuracy.

## Browser evidence

Seller and discovery harnesses passed at 1440, 768, 390 and 320 px. Seller checks
exercise preview, failure/retry, title-only search, blank manual creation fields,
adding two photos and removing one. Requests use synthetic Auth/database/model
responses; browser image conversion is real. Reports/screenshots remain ignored
under `.work/m5-browser` and `.work/m4-browser`.

Baseline route, design-system, marketplace and unconfigured Auth browser suites
also passed at all four widths. State-specific photo screenshots scroll the React
Native container so preview, error, photo count and removal feedback are visible.
The independent finish reviewer returned **ship** for observed web fixtures, with
no material fixes. This verdict does not cover native hardware or model accuracy.

The Design Taste scan inspector reports zero failures and one desktop whitespace
warning: the established 600 px form measure intentionally keeps scanning readable.
Native camera hardware, Android/iOS builds and screen-reader device testing have
not been performed. Browser checks do not substitute for these.

## Database, service and release boundaries

Migrations `20261105000100` through `20261105000400` are applied to the dedicated
development Supabase project. They add seller commands/history, actor binding,
similar-name search, private photo Storage and service-only embeddings. Direct
client writes and feature reads are denied. No production project was changed.

The local Python service uses server-only credentials and CPU models. Start it
with `scripts/start-photo-service.ps1`; setup and model downloads are documented
in [the service README](../services/recognition/README.md). The web export can be
hosted separately on Vercel; no public inference endpoint or deployment exists.
Real product accuracy calibration, production service hardening, distributed rate
limits and storage-orphan reconciliation remain release work. Private signed
image URLs expire after 60 seconds; refresh the gallery to renew them.

Rollback should disable the photo endpoint and revert client code first. Preserve
stock/audit records and existing photos; do not drop populated tables or reverse
applied migrations destructively. Use a reviewed forward migration for corrections.
No merge, deployment, sale, reservation or M6 implementation is included.
