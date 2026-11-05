# Database and hosted Supabase workflow

## M3 status

The identity migration is applied to the dedicated Paninda development project. Client authentication, live Auth and hosted Data API authorization tests pass. Follow [M3 setup](m3-setup.md) and [verification](m3-verification.md) for remaining native acceptance and reproducible evidence.

## Initial migration contract

`20261102000100_identity_foundation.sql` creates:

| Table        | Keys and constraints                                                                                            | Access and deletion                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| profiles     | Auth user UUID primary key; display name up to 80 characters; created/updated timestamps                        | Read own row, update own display name only. Auth-user deletion cascades unless a membership restricts profile deletion. |
| shops        | UUID primary key; trimmed nonempty name up to 120 characters; created/updated timestamps; nullable archive time | Members read their shops. No client writes. Referenced shops cannot be hard-deleted.                                    |
| shop_members | Composite shop/user key; owner, manager or staff role; creation time; user/shop lookup index                    | Users read only their own memberships. No client writes or self-assignment. User/shop foreign keys restrict deletion.   |

All three tables enable RLS and explicitly revoke anonymous access. Shop RLS uses
the caller's visible membership rows without recursive policies or privileged
membership helpers. The Auth insert trigger creates an empty profile and ignores
user-editable metadata. Its security-definer function has an empty search path
and no client execution grant. Timestamps are maintained by triggers. Membership
administration, owner-transfer invariants and their audit trail belong to M5;
no UI or API for them ships in M3. Trusted synthetic fixtures are test-only.

Rollback before a shared deployment can discard the disposable test database.
After applying to a shared project, use reviewed forward migrations; do not drop
profiles or Auth triggers casually. Shops should be archived before any later
transaction model adds further retention rules.

The agreed development workflow uses hosted Supabase. Docker is optional for running an isolated local stack; it is not required to begin Paninda or maintain this repository.

## Planned data model

The initial model will cover profiles, shops, shop memberships, product catalog identities, shop-specific offerings/prices, inventory and movements, Saved Stores, reservations/items, sales/items, payments, receipts and notifications. M3 must document actual names, constraints, indexes, deletion behavior and access rules before migration review.

- One account may belong to multiple shops; membership in one never grants access to another.
- Catalog identity is separate from shop-specific price, availability and quantity.
- Money uses integer centavos for PHP, with a documented discount/rounding policy before POS work.
- Inventory mutation and completed sale creation are atomic and idempotent.
- Reservation transitions are explicit and enforced by trusted operations.
- Payment state must come from authorized manual verification or a verified provider event, never a client claim or QR scan.
- RLS is enabled on every client-accessible table and tested with anonymous, customer, shop-member and unrelated-shop identities.

## Version-controlled migration process (from M3)

Install a reviewed Supabase CLI version as a project development dependency, then:

```powershell
npx.cmd supabase init
npx.cmd supabase login
npx.cmd supabase link --project-ref YOUR_DEVELOPMENT_PROJECT_REF
npx.cmd supabase migration new initial_schema
```

Review and write real SQL in the generated migration. Test against a disposable development project, including negative authorization cases. Before applying, verify the linked project reference and inspect pending changes:

```powershell
npx.cmd supabase db push --dry-run
```

Only after review and confirmation that the target is the intended non-production project, apply with `npx.cmd supabase db push`. Do not run production migrations as ordinary PR CI. If a CLI operation requires a local database container, use an isolated hosted test path for the equivalent validation or document that specific check as blocked; installing the CLI does not require adopting Docker for everyday app work.

Already-applied shared migrations are immutable. Fix with a new forward migration and document recovery. Use synthetic seed data only. Never copy production customer data into routine tests or Git.

## Environments and access

Provision separate development, preview/staging and production projects as needed. Keep database passwords and privileged keys in the appropriate secure service, not Expo environment variables. Use publishable keys in the app and authenticated test identities to verify RLS. Generated database types belong in the repository once an actual schema exists; do not invent them in advance.

See [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations) and [Supabase local/hosted development](https://supabase.com/docs/guides/local-development/cli/getting-started). Local migration/database checks are not marked as passed in M0.

## M4 discovery schema

See [M4 contract](m4-discovery-brief.md) and [verification](m4-verification.md).
Migrations 20261104000100 and 20261104000200 are applied to hosted development.
Products have UUID identity and constrained category/unit/description; identifiers
use globally unique, checksum-valid GTIN-14 barcodes. Shop products use a composite
shop/product key, nonnegative integer centavos and constrained availability.
Referenced shops/products cannot be deleted while offerings exist. Identifiers
cascade on product deletion; saved rows cascade on user/shop deletion.

Public shop columns are explicitly granted; created_at and future private columns
are not anonymous-readable by default. New shops and products default unpublished,
and offerings default unlisted. Saved Stores uses a composite user/shop key and
owner-only read/insert/delete RLS. Duplicate saves use conflict-do-nothing. Client
catalog writes remain denied. Indexes support publication, category and relation
lookups; paging is bounded to twelve displayed rows with deterministic ordering.
No stock quantities, reservations or payment mutations are introduced.

## M5 seller inventory and reference photos

Migrations 20261105000100–20261105000400 extend M4 with private inventory balances,
append-only movements/audit, per-actor idempotent commands, optimistic revisions,
role checks under shop locks and similar-name search. Public offerings still do
not expose stock quantities. Existing offerings start at zero until counted.

`product_photos` stores compressed-image metadata; `product_photo_features` is
service-only. The private `product-photos` bucket permits reads through visible
metadata and denies client writes. Trusted photo RPCs recheck the catalog-owning
shop role, eight-photo limit, dimensions, bytes and duplicate hash under a lock.
Deletion removes searchable features before object cleanup. See the
[M5 integrity contract](m5-seller-brief.md) and [verification](m5-verification.md).
