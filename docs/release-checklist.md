# Release checklist

M0 is not a production release. Mark each item with PASS, FAIL, BLOCKED or NOT APPLICABLE and evidence when preparing an actual release.

- [ ] Scope, version, changelog and release notes reviewed.
- [ ] Formatting, lint, typecheck, tests, Expo validation, web export and security checks pass on the release commit.
- [ ] Remaining dependency advisories are reviewed and explicitly resolved or documented.
- [ ] Secrets and generated/private data are absent from source and history; compromised credentials rotated.
- [ ] RLS denies cross-user/cross-shop access under restricted identities.
- [ ] Inventory, sales, reservations, payment verification and receipt privacy pass concurrency/idempotency/authorization tests.
- [ ] Migrations and recovery procedures are tested on isolated data; target project verified.
- [ ] Public environment values and trusted server secrets point to the intended environment.
- [ ] Original assets, identifiers, permissions, privacy disclosures and store metadata are complete.
- [ ] Android preview and production build artifacts tested; versions and signing recorded.
- [ ] iOS signing, distribution and real-device behavior tested with supported Apple access.
- [ ] Web direct links, route refresh, HTTPS, keyboard access, mobile layouts and failure states verified.
- [ ] Camera/QR/manual fallbacks, notifications, file handling and offline claims match tested behavior.
- [ ] Monitored private security reporting and incident response are in place.
- [ ] Deployment credentials, environment protections and explicit production approval are configured.
- [ ] User authorizes the production publication.
- [ ] Versioned release records commit, platform build IDs, migrations, config changes, known limits and rollback.
- [ ] Post-deployment smoke checks succeed and recovery remains available.
