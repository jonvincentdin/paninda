# Testing and verification

## Required local checks

Use the Node/npm versions documented in development setup and begin with `npm.cmd ci`.

| Command                      | What it verifies                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| `npm.cmd run format:check`   | Repository formatting, excluding verbatim source specifications and generated output       |
| `npm.cmd run lint`           | Expo-compatible ESLint rules, with zero warnings                                           |
| `npm.cmd run typecheck`      | Strict TypeScript, including unchecked indexed access                                      |
| `npm.cmd run test:ci`        | Expo/Zod compatibility plus application unit/component behavior and configuration coverage |
| `npm.cmd run check:expo`     | Package alignment with SDK 58 and evaluated app configuration                              |
| `npm.cmd run build:web`      | Static production web compilation to `dist/`                                               |
| `npm.cmd run security:lint`  | ESLint security rules over first-party app source                                          |
| `npm.cmd run security:audit` | npm advisories across the complete dependency tree, failing at high/critical severity      |
| `git diff --check`           | Whitespace errors, not runtime behavior                                                    |

`npm test -- --runInBand` works with the chosen Jest runner. `test:ci` additionally runs a Node test against Expo's actual CLI schemas because a security override crosses a dependency major version; do not remove that test without resolving the override.

## Meaningful baseline tests

Configuration tests cover absent values, incomplete pairs, placeholders, malformed/insecure origins, credentials embedded in URLs, privileged/unsupported keys, normalization and avoiding key disclosure. Component tests cover a credential-free startup and make sure syntactically valid configuration is not described as a verified connection.

Coverage thresholds apply to the configuration module: 90% statements/functions/lines and 85% branches. They are not a claim of application-wide coverage or security completeness. The app is intentionally small at M0.

## CI

`ci.yml` runs quality checks and a web export for PRs and pushes to `main`; coverage is preserved for diagnosis. `security.yml` runs source security lint, npm audit and Gitleaks history scanning for PRs, pushes and weekly. Gitleaks is pinned and checksum-verified; output is redacted. No job needs production credentials, modifies a database or deploys. Record actual GitHub check names and run URLs after the first successful run before configuring required checks.

## Platform and database acceptance

Web export does not verify layout, keyboard focus, external links, safe areas, cameras, speech, touch, notifications, offline behavior or native builds. Inspect browser layouts at 1440, 768 and 390px and test real controls. Native behavior needs Android/iOS devices or supported simulators and signed builds.

At M3, test RLS using realistic restricted identities, not only an owner/service-role connection. At transactional milestones, test shop isolation, negative quantities, insufficient stock, concurrent requests, retries, idempotency, partial fulfillment and receipt privacy. Use isolated non-production infrastructure and synthetic records. A missing backend is a blocked test, not a pass.

Document command, environment, result, failure details and any unresolved limitation in each milestone report.
