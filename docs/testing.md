# Testing and verification

## M3 account and authorization checks

`npm run test:ci` includes 41 Jest app tests and four Node tests, including an
isolated PostgreSQL migration/RLS test. `npm run test:rls` runs the SQL boundary
test without Docker. A minimal Auth fixture supplies identity for these tests.

`npm run test:auth:web` checks an unconfigured export at four widths; when local
public configuration exists, build this export with `EXPO_NO_DOTENV=1` and the two
public variables unset. `npm run test:auth:fixture` checks registration, errors,
confirmation, refresh restoration and sign-out using intercepted synthetic
responses. The separate fixture export uses port 4181; see CI for its exact
environment. Never point the fixture harness at a real project.

`npm run test:auth:hosted` is opt-in and restricted to the Paninda development
reference. Supply `PANINDA_TEST_PROJECT_REF`, `PANINDA_TEST_PUBLIC_KEY` and
`PANINDA_TEST_SECRET_KEY` only through the process environment. It creates synthetic
users and shops, checks live Auth and Data API boundaries, and deletes its fixtures
in `finally`. It does not send mail and does not run in ordinary PR CI. Never log
credentials or place the privileged key in an Expo variable. It verifies refresh
token revocation, not instant revocation of previously issued access JWTs.

Browser evidence is in `.work/m3-browser`; hosted evidence in `.work/m3-hosted`.
Browser success does not establish native secure storage or keyboard behavior.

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

## M1 browser regression

Run `npm.cmd run build:web`, then leave `npm.cmd run preview:web` running on loopback port 4173. In a second terminal run `npm.cmd run test:web`. The project-local Design Taste CDP helper drives an installed Chrome, Edge or Chromium (`CHROME_PATH` can select an executable). It checks 1440, 768, 390 and 320px widths, direct routes, selected tabs, browser Back, unknown-route recovery, visible keyboard focus, action colors, target sizes, overflow, runtime exceptions and blocked-font/reduced-motion navigation. Reports and screenshots are ignored local artifacts under `.work/m1-browser/`.

These checks validate a Chromium browser, not native devices or assistive-technology behavior. Native safe areas, gestures, system text scaling, icons and splash screens still require device acceptance. Component tests cover safe configuration feedback, honest preview states and font loading/failure.

M2 adds `npm.cmd run test:design` against the same local export server. It exercises the component preview at the same four widths, including input validation, quantity bounds, keyboard selectors, dialog focus containment/escape/restoration, cancel/reset and search/error recovery. Its screenshots and report are under `.work/m2-browser/`, included in CI's browser artifact. See [component contracts](components.md).

## Hosted checks

The pre-M3 redesign adds `npm.cmd run test:marketplace`. It checks sample search/category intersection, empty-state recovery, detail reveal without test-injected scrolling, focus transfer/return and bounded, decoded product images at 1440, 768, 390 and 320px. Evidence is saved in `.work/marketplace-browser/` and retained by CI. The toolchain test follows Expo CLI 58.1.18's JSON Schema plugin/output validation and injected Zod MCP schema API, preserving negative-input assertions.

`ci.yml` runs quality checks and a web export for PRs and pushes to `main`; coverage is preserved for diagnosis. `security.yml` runs source security lint, npm audit and Gitleaks history scanning for PRs, pushes and weekly. Gitleaks is pinned and checksum-verified; output is redacted. No job needs production credentials, modifies a database or deploys. Record actual GitHub check names and run URLs after the first successful run before configuring required checks.

## Platform and database acceptance

Web export does not verify layout, keyboard focus, external links, safe areas, cameras, speech, touch, notifications, offline behavior or native builds. Inspect browser layouts at 1440, 768 and 390px and test real controls. Native behavior needs Android/iOS devices or supported simulators and signed builds.

At M3, test RLS using realistic restricted identities, not only an owner/service-role connection. At transactional milestones, test shop isolation, negative quantities, insufficient stock, concurrent requests, retries, idempotency, partial fulfillment and receipt privacy. Use isolated non-production infrastructure and synthetic records. A missing backend is a blocked test, not a pass.

Document command, environment, result, failure details and any unresolved limitation in each milestone report.

## M4 discovery

`npm.cmd run test:discovery:web` uses the same isolated fake-backend export and
port 4181 as the Auth fixture suite. CI runs both serially. Set EXPO_NO_DOTENV=1,
EXPO_PUBLIC_SUPABASE_URL=https://auth-preview.invalid and
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_browser_fixture_only when
exporting. Do not run this harness against a real configured export.

`npm.cmd run test:discovery:hosted` is opt-in, requires the exact development
project reference and transient test secret/public keys in process environment,
and removes its own synthetic records. It never runs in ordinary PR CI. See the
script's environment guards and M4 verification for scope. Baseline browser suites
on port 4173 require an unconfigured export (EXPO_NO_DOTENV=1, public variables unset).

## M5 seller and reference photos

`npm.cmd run test:seller:web` uses the same isolated port 4181 export with
`EXPO_PUBLIC_PRODUCT_RECOGNITION_URL=http://127.0.0.1:9411/recognize` added at build
time. Its model, database and Storage requests are intercepted synthetic fixtures.
CI runs this after the Auth/discovery fixtures. Screenshots include scrolled photo
states because React Native's scroll container is not a full-page browser document.

`npm.cmd run test:seller:hosted` and `npm.cmd run test:photos:hosted` are opt-in
development checks with transient environment credentials and fixture cleanup.
The photo test requires the local Paddle service. Python tests and model setup
are documented in the service README. Never infer real-world recognition accuracy
from synthetic images or native camera support from browser fixtures.
