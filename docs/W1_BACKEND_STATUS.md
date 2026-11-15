# W1 backend status

Updated: 2026-11-15 (Asia/Singapore)

## Result

The W1 backend portion is complete. The React/Vite application now has the version-controlled Supabase M3-M5 backend and a browser service layer. W1 frontend integration remains pending because the visible prototype screens still use local fixtures.

| Backend area | Status | Current contract |
| --- | --- | --- |
| Supabase CLI | Complete | Pinned at `2.122.0`; linked to `paninda-development` |
| Schema migrations | Complete | Seven local M3-M5 migrations match the hosted development database |
| Authentication | Complete | PKCE browser client, session lifecycle, signup/sign-in/recovery/password/sign-out adapters |
| Hosted Auth URLs | Complete | Vite login site URL and local password-recovery redirects applied through `config push` |
| Profiles and roles | Complete | Own-profile RLS plus owner/manager/staff membership isolation |
| Discovery | Complete | Published shops/products, bounded search, barcode lookup and Saved Stores APIs |
| Seller inventory | Complete | Actor-guarded, idempotent `seller_command` RPC plus inventory/history reads |
| Product photo metadata | Complete | Private storage metadata, eight-photo cap and service-only embeddings |
| Photo recognition contract | Complete | Browser adapter and PaddleClas service return only `{ title }` or `{ title: null }` |
| Generated schema types | Complete | Generated from the linked `public` schema with the Supabase CLI |
| Reservations/POS | Not started | M6 and later backend tables or commands were not introduced |

## Supabase CLI evidence

- `supabase projects list` confirmed the target project is active and in Singapore.
- `supabase db push --dry-run --linked` returned `upToDate: true` with no pending migrations.
- `supabase migration list --linked` matched all seven local and remote migration versions.
- `supabase db lint --linked --level warning` returned no schema errors.
- `supabase gen types typescript --linked --schema public` generated `src/lib/supabase/database.types.ts`.
- A reviewed `supabase config push` changed only `auth.site_url` and `auth.additional_redirect_urls`. Seven undeclared remote settings, including MFA and OTP settings, were preserved.
- A post-push `supabase config diff` reported zero declared updates.
- The ignored Vite environment was populated with the hosted URL and publishable key through the CLI; a read-only anonymous Data API request completed successfully without exposing credentials or row contents.

Docker is not installed on this workstation, so the CLI used the dedicated hosted development project. The isolated PGlite suite still executes every migration from an empty PostgreSQL-compatible database for repeatable authorization checks.

## Verification

`npm run backend:check` passes:

- ESLint;
- 5 migration/RLS/integrity tests;
- 6 browser-backend contract tests;
- production Vite build with 3,709 transformed modules.
- GitHub Actions coverage for clean install, backend checks, build and high-severity audit.

The Supabase policy tests cover anonymous denial, profile isolation, published discovery, Saved Stores ownership, seller role enforcement, actor guards, idempotency, stock integrity, private photo metadata and search visibility.

`npm audit --audit-level=high` passes with no high or critical findings. Two low and four moderate transitive findings remain; the offered full fix includes breaking dependency changes.

## Remaining W1 work

The UI still needs to replace its local authentication, discovery, shop, inventory and scanning state with the modules in `src/lib/supabase`. That is the W1 frontend integration phase, not additional backend schema work.

The PaddleClas runtime, official model archives and public recognition hosting remain external operational assets. The service source and authorization boundary are present, but this branch does not claim public hosting or measured real-product accuracy.
