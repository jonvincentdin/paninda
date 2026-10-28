# Security policy

Paninda is pre-release. Only the current `main` foundation is maintained; there is no production release or security support commitment for historical preview builds.

## Report privately

Do not put vulnerability details, tokens or customer records in issues, discussions, screenshots or PR descriptions. If you already collaborate with the repository owner, use your established private communication channel with `jonvincentdin` and provide a minimal sanitized reproduction.

A dedicated security email and GitHub private vulnerability reporting channel have **not** been configured. If you do not have a private channel, contact the owner through their existing GitHub profile contact options to request one before disclosing details. Establish a monitored reporting channel before external testing or release; do not invent an address or response-time promise.

Include the affected commit/version, platform, impact, reproduction steps, and a suggested mitigation if known. Use synthetic records and redact credentials.

## If a credential is exposed

Revoke or rotate it immediately in the issuing service. Review access logs, affected records and downstream copies. Removing it in a later commit is insufficient. Coordinate any history rewriting with collaborators and the owner; do not force-push without authorization. Invalidate relevant sessions and rebuild clients if public configuration must change.

## Prevention and limits

Real environment files and signing assets are ignored. CI has read-only repository permissions and no production secrets. Public client keys are not secrets and must be backed by RLS and least-privilege server operations once the backend exists.

See [security architecture and known toolchain advisories](docs/security.md). GitHub secret scanning, push protection and CodeQL are not enabled on this private repository; see the verified account limitations in [GitHub workflow](docs/github-workflow.md). Repository ignore rules and static analysis do not prove that all vulnerabilities are absent.
