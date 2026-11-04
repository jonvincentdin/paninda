# M4 discovery verification

M4 adds published shop/product browsing, server search and filters, shop-specific
PHP prices, personal Saved Stores, canonical product identifiers and safe code
entry. The user authorized this milestone on 2026-11-04. M5 is not started.

## Database and authorization

The two immutable M4 migrations are applied to dedicated hosted development
`wpmcwstoyzrcucmlxhgg`. The design and integrity contract preceded migration in
[the discovery brief](m4-discovery-brief.md). No real catalog was seeded.

- Public discovery requires published products and published, unarchived shops;
  offerings additionally require an explicit listing flag.
- Products have shared identity; offerings carry each shop's integer-centavo price
  and stated availability. These flags are not counted inventory.
- Saved Stores is keyed by user/shop, with owner-only read/insert/delete policies.
  Hidden shops reveal no public details but remain removable from the saved list.
- Clients cannot modify catalog, prices, shop publication or staff roles.
- Barcodes are stored as checksum-validated GTIN-14, with leading-zero canonicalization
  for supported EAN/UPC-A input. UPC-E is deliberately not decoded.
- Code entry accepts validated Paninda shop/product UUID destinations and same-origin
  web links. It rejects arbitrary external links and payment codes.

`test:discovery:hosted` passed against live Auth and the Data API using two disposable
users, three shops and two products. It exercised public joins/filtering, distinct
shop prices, hidden catalog, duplicate saves, cross-user denial, forged ownership,
anonymous access denial, price-write denial and removal after unpublishing a shop.
All fixtures were removed. Sanitized evidence: `.work/m4-hosted/report.json`.
No email was sent by this test.

## Repeatable checks

`test:ci` includes executable PostgreSQL RLS tests for identity and discovery, three
toolchain compatibility tests and 44 Jest tests. Code parsing covers unsafe links,
checksum/canonicalization and stale-response suppression after account changes.

`test:discovery:web` uses an isolated export configured with the synthetic URL
`https://auth-preview.invalid` and intercepts backend responses. It exercises search,
category empty states, product/store details, guest sign-in prompts, save/remove,
barcode lookup, invalid routes and network recovery at 1440, 768, 390 and 320px.
Screenshots and reports live under `.work/m4-browser/`; CI retains them with the
existing browser suites. This is UI evidence, separate from the hosted RLS test.

The design inspector on manual code entry reports zero failures and one desktop
whitespace warning. This short bounded form intentionally does not stretch to fill
the viewport. No new raster imagery was introduced. The independent review opened
40 captures; its only material finding was stale DESIGN.md prose about the old
sample-only Home. The documenter updated that record while preserving tokens;
the reviewer's final verdict was **ship** for that scored documentation fix at
local web scope. The original review required no visual implementation changes.

## Verification results (2026-11-04)

- Formatting, ESLint, strict TypeScript, security lint and Expo compatibility/config:
  passed. Expo adds camera permission only, with microphone recording disabled.
- Five Node tests and 44 Jest tests passed. Configuration coverage remains 100%;
  this is not a claim of whole-application coverage.
- Web export passed. Existing navigation, design-system, marketplace and account
  browser suites passed, including intercepted Auth UI contracts.
- Hosted discovery/RLS passed with cleanup. M4 browser contracts passed at all four
  widths with no horizontal overflow or runtime exceptions.
- Dependency audit passed the high/critical gate: 1 low and 38 moderate findings
  remain in the dependency tree. No forced incompatible upgrades were applied.
- Staged-diff Gitleaks scan passed with redacted output; no secrets or generated
  preview artifacts are included in the commit.

The stacked PR carries latest-head GitHub CI/security run links and browser artifact
evidence after push. No merge or deployment is part of this milestone delivery.

## Platform limits and recovery

Native camera permission/denial, hardware barcode scanning, universal/deep-link
handoff and device text scaling still require Android/iOS acceptance. Web uses
manual paste/entry and never requests camera permission. Camera use is opt-in on
native, with no microphone permission. No release build or deployment is claimed.

Catalog editing and QR generation/sharing belong to seller work in M5. The hosted
catalog is empty until trusted records are created; an empty page is truthful.
An unconfigured build retains the explicitly labeled sample showcase; a configured
backend error never silently substitutes samples.

Rollback application code through the preceding branch/commit. Keep applied shared
migrations intact; use reviewed forward migrations for any schema correction.
Private data must not be added to public catalog columns. Future stock, reservation
and payment operations require their own documented integrity rules.
