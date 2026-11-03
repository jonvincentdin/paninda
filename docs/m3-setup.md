# M3 hosted development setup

Use a separate **development** Supabase project. Never reuse a production project
or another application's database. The committed CLI configuration alone does not
provision or change any hosted service.

## Current development connection

Created and linked through the CLI on 2026-11-04 at the user's request:
`paninda-development`, reference `wpmcwstoyzrcucmlxhgg`, Singapore region.
The app's public configuration is in ignored `.env.local`; Auth health was
verified. The identity migration is applied; hosted password/confirmation settings
and Auth/RLS integration tests are verified. Real inbox confirmation and connected
browser login/restoration/sign-out also passed; the temporary account was removed.
Native-device acceptance remains pending. The existing projects were not modified.

The generated database password is stored in Windows-encrypted form in ignored
`.work/paninda-development-db-password.dpapi`, readable only through the Windows
identity used for creation. It is not a portable backup. If unavailable under
another Windows identity, reset the database password in the Supabase dashboard
and keep the replacement in a password manager. Never commit or share this file.

## Connect the app

1. Create/select the Paninda development project in the Supabase dashboard. Keep
   its database password in a password manager, never chat or tracked files.
2. Copy `.env.example` to `.env.local`. Set the project HTTPS URL and its
   `sb_publishable_...` key. These two values are public client configuration.
   Never use a secret/service-role key.
3. In Authentication, enable email/password, enable email confirmations and set
   minimum password length to 12. Configure permitted development email recipients
   or a suitable SMTP provider; default email service restrictions may apply.
4. Set the development Site URL to `http://127.0.0.1:4173/account` for the local web
   export. For another development host, use its actual account URL. This build
   confirms email then asks the user to sign in manually; no automatic deep-link
   session exchange is promised. A device must reach the chosen confirmation URL.
5. Restart Expo after changing public variables. Exported builds bake those values
   in and must be rebuilt. Missing/invalid configuration preserves guest browsing.

## Review and apply migrations

```powershell
npx.cmd supabase login
npx.cmd supabase projects list
npx.cmd supabase link --project-ref YOUR_DEVELOPMENT_PROJECT_REF
npx.cmd supabase db push --dry-run
```

Verify the linked project is the intended development target and review
`supabase/migrations/20261102000100_identity_foundation.sql`. Then apply:

```powershell
npx.cmd supabase db push
```

Do not paste CLI login tokens or database passwords into chat. Use CLI prompts.
The migration creates profiles for existing Auth users and future registrations.
It grants no client ability to create shops, assign members or elevate roles.

## Validation

`npm.cmd run test:rls` runs isolated PostgreSQL authorization tests without Docker
or external credentials. It does not replace hosted verification. After migration,
use synthetic development users to test own-profile reads/updates, denial of
cross-user updates, anonymous access denial and membership isolation through the
Data API. Privileged fixture provisioning belongs in a trusted development tool,
never in the app. No production fixtures or destructive reset is authorized here.

Generated schema types are captured in `src/lib/auth/database.types.ts` from the
verified hosted public schema. Readers also validate the small projections they
return. Regenerate using `npx.cmd supabase gen types typescript --linked --schema public`
after future reviewed migrations; write UTF-8 without a byte-order mark.

To reproduce hosted Auth configuration, copy `supabase/hosted-development.toml`
to a temporary workdir's `supabase/config.toml`, run `supabase config diff` with
that workdir and the explicit development reference, then `config push` after
review. Do not push the full optional-local config to hosted projects: its default
values differ from hosted MFA, rate-limit, pooler and storage settings.

## Session storage

Native sessions use encrypted Expo SecureStore with device-only unlocked access;
web sessions use browser local storage and Supabase's browser coordination. Web
storage is accessible to application JavaScript, so preventing XSS remains vital.
Blocked/corrupt storage errors offer recovery, not a silent durable-session claim.
Device sign-out uses Supabase's local scope; it does not sign out other devices or
instantly revoke an already issued access token. Server authorization remains RLS.

Sources: [Supabase React Native Auth](https://supabase.com/docs/guides/auth/quickstarts/react-native),
[RLS](https://supabase.com/docs/guides/database/postgres/row-level-security),
[Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/).
