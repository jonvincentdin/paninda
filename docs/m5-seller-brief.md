# M5 seller workspace and integrity contract

Authorized 2026-11-05. Mode: Operate. Extend the approved bright marketplace;
preserve its tokens, customer navigation and shared controls. No new visual world.

THESIS: Select the correct shop, see its stock, and record a deliberate change.
OWN-WORLD: Paninda storefront mark, white/charcoal/green, Manrope/Inter, readable
forms and compact inventory rows that stack on narrow screens.
STORY: Your store lists authorized shops; a selected shop opens Inventory,
Shop details, Team and History. A product opens focused listing and stock forms.
FIRST VIEWPORT: Shop name and role stay visible above the working section. The
primary inventory view leads with product search and current quantities, not KPIs.
FORM: Ordinary extension of the established app; no decorative dashboard or charts.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Objects and tasks

### Photo search decision (2026-11-05)

Photo recognition is search-only for customers and every seller role. The selected
direction is PaddleClas PP-ShiTu retrieval against labeled reference product photos.
The centered main object is matched to an existing product; only its title enters
similar-name search. No match falls back to typing a name. Seller results remain
scoped to the selected shop and its existing inventory permissions.

Adding products is manual. There is no scan-to-create action, model-generated form
prefill, or automatic save/publication/stock change. Recognition responses are
reduced to a title; all other fields are ignored. Qwen3-VL and its project-local
Ollama runtime were removed at the user's request. The former generative gateway
and prefill contracts are removed from source and tests.

Reference-photo collection, indexing and CPU inference are configured locally and
verified against the development Supabase project. Synthetic catalog images prove
the integration, not real-world recognition accuracy. Existing catalog text alone
is insufficient to build the image gallery. Private gallery access is enforced by
the service and database. Vercel can host the web export; public recognition-service
hosting remains a separate deployment concern.

### Multiple reference photos and storage contract

Owners/managers of the catalog-owning shop can add/remove up to eight photos per
product; staff can search but cannot change reference images. Uploads are decoded,
orientation-corrected, resized to at most 1024 px, and re-encoded as metadata-free
JPEGs at progressively reduced quality/dimensions until at most 160,000 bytes.
Original images are never persisted. Each saved compressed image receives its own
PP-ShiTuV2 embedding. Search scores every permitted photo, groups by product using
its best score, and rejects low-scoring or ambiguous matches. Removing a photo
removes its embedding immediately; the private storage object is then deleted.

The private Storage bucket grants reads only through visible photo metadata;
clients cannot write it directly. A trusted service validates the signed-in user
and catalog-owner role before upload, with the same permissions rechecked inside
the committing database function under the shop lock. Photo count and deduplication
are enforced in that transaction. Embeddings are service-only. Public searches
use published products; seller searches must be constrained to an authorized shop.
Never cache private search permissions or return a private match to a guest.

Stop after M5. Do not start M6 automatically.

- New seller accounts start with no shops, not a seeded dashboard.
- Each shop has one or more owners, managers and staff with explicit membership.
- Owners create/edit/archive shops, add existing accounts and manage staff roles.
- Owners can transfer ownership to an existing member without leaving zero owners.
- Managers edit shop details, products, offerings, identifiers and stock.
- Staff read private inventory/history and adjust stock or availability only.
- Quantities are whole sale units, 0 through 1,000,000,000. A 1 kg package is one unit.
- Prices remain integer PHP centavos; fractional stock and sales are outside M5.
- Products retain shared identity; a catalog's creating shop controls its metadata.
- A different shop may attach a published product and manage only its own offering.
- Every adjustment records delta, resulting quantity, actor, reason and time.
- No actual stores, staff or stock are supplied; verification uses disposable fixtures.

## Database contract (before migration)

Add private inventory balances and immutable movement history, plus a private shop
audit log and per-actor operation ledger. Public offerings do not expose stock counts.
All mutation paths are explicit authenticated security-definer RPC commands with
empty search paths, bounded payload validation and server-side role checks. Direct
client table writes remain denied. RLS governs private reads using nonrecursive
membership helpers; public discovery policies continue to apply independently.

Every command carries a UUID operation ID. The server serializes that actor/ID,
rejects reuse with different input, and records response atomically with mutation.
Shop-row locks serialize shop mutations, membership changes and inventory updates;
authorization is checked again after acquiring the lock. A revoked account cannot
replay a previously authorized response. Stock changes lock the balance, use checked
arithmetic, reject negative/overflow results and append exactly one movement.
Existing offerings get zero balances; this is not inferred real stock and must be
counted by sellers. No opening quantity is fabricated.

Listing/product/shop editors use revision numbers to reject stale writes. Owners
cannot remove or demote the last owner; ownership transfer promotes the target and
demotes the actor in one transaction. Staff accounts are added by the account ID
they share from their own signed-in account screen; no email lookup or unsolicited
invitation email is introduced. Membership/audit rows contain IDs, never auth emails.

Archived shops reject mutations except owner restore; public discovery hides them.
History is append-only to clients. Foreign keys retain referenced shop/product/actor
records; no hard-delete UI or automatic audit deletion is introduced. Operations
stay online-only, with a visible pending/retry state. Unknown network outcomes retry
the same operation and payload; users must resolve them before changing the form.
No reservation, POS, payment or inventory deduction for a sale is implemented.
