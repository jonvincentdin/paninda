# Supabase boundary

M3 implements and verifies the identity foundation in the dedicated development project. Follow [the database guide](../docs/database.md), [hosted setup](../docs/m3-setup.md) and [verification](../docs/m3-verification.md) for current evidence and remaining email/native acceptance.

`config.toml` describes optional local development, not remote settings. The identity migration creates profiles, shops and private memberships. Seeds are disabled; no commerce tables or Edge Functions are introduced. Run `npm run test:rls` for isolated PostgreSQL policy tests without Docker.

Only public project URL and publishable key values may reach the app. Privileged operations and secrets belong in trusted server environments. SQL review and RLS access-boundary tests are required before enabling client database access.
