# Database and hosted Supabase workflow

## M0 status

No Supabase project, schema, migration, RLS policy, storage bucket or seed data has been created. The client library is installed but unused until M3. Do not infer backend readiness from `.env.example` or from the configuration preview.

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
