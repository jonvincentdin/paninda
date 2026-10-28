# Supabase boundary

M0 uses hosted Supabase as the planned backend workflow but provisions no project or schema. Follow [the database guide](../docs/database.md) at M3.

`config.toml`, real SQL migrations, seeds and Edge Functions will be created when they have actual behavior. Empty migration/function directories and a no-op `seed.sql` are intentionally omitted. Do not introduce placeholder SQL that suggests an access-control model has been implemented.

Only public project URL and publishable key values may reach the app. Privileged operations and secrets belong in trusted server environments. SQL review and RLS access-boundary tests are required before enabling client database access.
