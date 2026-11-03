# M3 authentication and database foundation

Status: M3 implementation and local, hosted and live browser authentication
verification complete. Native-device acceptance remains a release-validation
limitation. Authorized 2026-11-02, based on the approved marketplace redesign
branch. M4 has not started.

## Implementation

- Account route reached from Settings: email/password registration, confirmation
  instructions, sign-in, current account and device-local sign-out.
- Supabase initializes after mount only when public configuration is valid.
  Native sessions use Expo SecureStore; web uses Supabase browser persistence.
  Native refresh follows AppState with cleanup. Late restoration cannot overwrite
  a newer auth event. Recovery is explicit; errors never expose backend details.
- PKCE registration with manual sign-in after email confirmation. Redirects do
  not automatically adopt URL credentials. Passwords are cleared after success
  and when switching modes. No social login or password-reset flow is claimed.
- Versioned identity migration, private profiles, shops and memberships. Typed,
  runtime-validated profile/membership readers backed by CLI-generated types from
  the actual hosted schema. No client membership mutations.
- Supabase CLI config is for optional local development; it does not configure
  a hosted project. Docker remains optional.

## Evidence

App tests cover validation, duplicate submissions, safe errors, confirmation,
sign-out failures and restoration races. PostgreSQL tests apply the real migration
to PGlite with a minimal Auth schema/uid fixture, then use restricted roles to test
anonymous denial, own-profile access, cross-user update denial, shop isolation,
customer non-membership, protected columns and role-escalation denial.

This is real PostgreSQL policy execution, not hosted Supabase verification. The
Auth schema fixture does not emulate GoTrue, PostgREST or production extensions.
Browser evidence and final command results are recorded below.

### Verified locally

- 41 Jest app tests and four Node tests passed, including isolated PostgreSQL RLS.
- Formatting, ESLint, strict TypeScript, security lint, Expo compatibility/public
  configuration and web export passed.
- Navigation, component, marketplace and unconfigured account browser checks
  passed at 1440, 768, 390 and 320px.
- Configured account browser tests passed at all four widths with explicitly
  intercepted synthetic Auth responses: error recovery, signup confirmation,
  sign-in, refresh restoration and sign-out. 28 account/Settings captures retained.
- Design Taste source lint: zero failures/warnings. Render inspector: zero
  failures, one accepted desktop whitespace warning because the form is bounded
  at 600px. Independent Impeccable review: **ship**, scoped to responsive web UI.
  Documenter confirmed incumbent design compliance; no DESIGN.md change needed.
- Dependency audit gate passed: one low, 43 moderate, zero high/critical findings
  on 2026-11-04. No audit threshold was weakened.

### Verified against hosted development

- Applied migration `20261102000100_identity_foundation.sql`; subsequent dry-run
  reports up-to-date. Read back RLS enabled on profiles, shops and shop_members.
- Hosted configuration enforces 12-character minimum passwords and confirmed
  email, with the development account URL as Site URL. Other hosted defaults,
  including MFA and email rate limits, were preserved. Readback has no declared
  setting differences. Supabase database advisor returned no issues.
- Live Auth tests: unconfirmed password login denied, server-generated confirmation
  token accepted, password login, refresh, device sign-out and refresh-token
  revocation. Admin-generated confirmation links do not demonstrate email delivery.
- Live Data API tests: anonymous denial, own-profile access, cross-user update
  denial, protected-column denial, unrelated-shop isolation, customer membership
  emptiness and role-escalation denial. All synthetic fixtures were removed.
- A separate user-authorized email signup was accepted and issued no session.
  The user received and clicked its confirmation link; the server confirmed the
  email. Live connected-browser sign-in, reload restoration and device sign-out
  passed at 390px. The temporary account was removed. No email address, password
  or confirmation token is stored in tracked verification evidence.

## Development connection and remaining acceptance

On 2026-11-04, at the user's request, the CLI created and linked
`paninda-development` (`wpmcwstoyzrcucmlxhgg`) in Singapore (`ap-southeast-1`).
The public URL and publishable key are configured in ignored `.env.local`.
The live Auth health endpoint returned GoTrue v2.197.0. The generated database
password is stored only in Windows-encrypted form in ignored
`.work/paninda-development-db-password.dpapi`; it was not printed or committed.
The identity migration has now been applied and tested. The temporary email-test
account was confirmed, verified and removed.

1. Full natural-expiry behavior and broader email-provider delivery still require
   release validation. The tested provider delivered the real confirmation email;
   production SMTP and universal deliverability are not claimed. No automatic
   sign-in from the redirect is promised; users return to sign in manually.
2. Verify secure storage, background/resume, keyboard and text scaling on Android
   and iOS. SecureStore can reject large payloads; failures surface as recoverable
   errors rather than falling back to unencrypted native storage.

No deployment, shop-management interface, product transactions, inventory,
reservations, payment flow or M4 discovery is introduced.
