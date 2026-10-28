# Security architecture and current limits

## Client/server trust boundary

Treat browser and mobile clients as untrusted. A publishable key identifies the project; it does not authorize access to private records. Once backend work begins, enforce ownership and shop membership in RLS and trusted server operations. UI roles, hidden controls and unguessable IDs are not access controls.

Keep service-role/secret keys, database passwords, signing keys and payment secrets out of client source and all `EXPO_PUBLIC_*` values. Use a typed public config boundary with sanitized errors. Store backend secrets in the appropriate service and give CI only the permissions it needs. Ordinary PRs receive no production secrets.

Supabase client initialization, persistent session storage and auth lifecycle handling are deferred to M3. Native secure-storage and browser-session tradeoffs must be explicitly reviewed then. No authentication or RLS is claimed as implemented in M0.

## Data integrity requirements

Inventory mutation, sales, reservation fulfillment and payment state are server-authoritative. Use atomic operations, constraints, audit records and idempotency keys. Test cross-shop and cross-customer denial cases. Uploaded payment proof and QR scans never prove payment. Validate uploads and signed URLs before storage features are enabled.

## Repository protections

Real environment files, signing material, generated builds and diagnostic logs are ignored; `.env.example` is explicitly allowed. Review staged content before every commit. Keep the repo private and use authenticated credential management, never token-bearing remote URLs. Official CI actions are pinned to commit SHAs and checkout does not persist credentials.

Dependency alerts and automated security fixes are enabled. GitHub rulesets, secret scanning/push protection and CodeQL are unavailable under the verified private-repository capabilities; exact evidence and manual steps are in [GitHub workflow](github-workflow.md). Security lint, npm audit and a checksum-pinned Gitleaks history scan are active checks. Gitleaks uses redacted output and needs no service credential; scan locally before pushing as CI detects leaks only after the push. These checks do not provide GitHub's pre-push enforcement or CodeQL's broader analysis.

## Toolchain advisory handling

The initial Expo dependency graph included `zod@3.25.76`, affected by [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5). A project override selects patched `zod@4.6.7`. This crosses Expo CLI's declared major range, so it is tracked in [ADR 0002](decisions/0002-toolchain-security-compatibility.md) and tested against the exact Expo plugin/output/command schemas, alongside CLI config, dev startup and web export. Do not remove the compatibility test or silently expand the override.

`deepmerge@4.3.1` has the low-severity [GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4), with no patched release at initialization. It is used by build/test configuration tooling; the app does not accept or merge untrusted remote configuration. Keep development servers local, do not run untrusted config, track upstream updates and review every audit. The audit gate remains high/critical from its initial configuration; low advisories are reported, not described as absent. Any new application use of this library needs a fresh assessment.

Expo's ESLint preset currently depends on React/import plugins whose published peer ranges include ESLint 9 but not 10. Retain the version selected by Expo instead of forcing an incompatible major; revisit when those peers support the new major. npm deprecation warnings are documented toolchain maintenance work, not ignored proof of compatibility.

## Before external testing or release

Establish a monitored private vulnerability-reporting channel, perform credential and dependency review, provision/test RLS with restricted identities, review privacy and retention requirements, validate upload and receipt authorization, and configure production approvals. See [SECURITY.md](../SECURITY.md) for current reporting limits and credential-exposure response.
