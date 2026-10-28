# M0 verification record

Date: 2026-10-28 (Asia/Singapore). Scope: inspection and private GitHub foundation. This record distinguishes local verification from hosted checks and external capabilities.

## Verified foundation

| Requirement                                | Result         | Evidence                                                                                                                      |
| ------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Correct local root                         | PASS           | `E:/Github/Paninda`; newly initialized Git repository, branch `main`                                                          |
| Repository identity and visibility         | PASS           | `jonvincentdin/paninda`; private; authenticated owner has ADMIN access                                                        |
| Correct origin                             | PASS           | `https://github.com/jonvincentdin/paninda.git`; no embedded credentials                                                       |
| Default branch                             | PASS           | Repository API and local tracking branch report `main` after the initial push                                                 |
| Initial commit                             | PASS           | Commit 2c1d6c1 exists locally and on the verified private remote                                                              |
| Initial commit secret scan                 | PASS           | Verified Gitleaks 8.30.1: staged scan found no leaks; hosted history scan passed                                              |
| Meaningful required files                  | PASS           | Source, tests, configuration, templates, policies, documentation and preserved original specifications inspected              |
| Secret/build ignore rules                  | PASS           | Git ignores environment files, signing material, dependencies, export output and diagnostics; `.env.example` remains included |
| `npm ci`                                   | PASS           | Clean install of the committed lockfile on Node 24.19.0 / npm 11.17.0                                                         |
| Formatting                                 | PASS           | `npm run format:check`                                                                                                        |
| Lint and security lint                     | PASS           | `npm run lint`; `npm run security:lint`                                                                                       |
| TypeScript                                 | PASS           | `npm run typecheck` after configuring Jest types                                                                              |
| Tests                                      | PASS           | 18 Jest tests across two suites; three Node compatibility tests; configuration module coverage 100%                           |
| Expo validation                            | PASS           | `npm run check:expo`; `expo-doctor` 20/20 checks                                                                              |
| Production web export                      | PASS           | `npm run build:web`; static output generated in `dist/`                                                                       |
| GitHub Actions runs                        | PASS           | Initial CI and Security runs completed successfully; linked below                                                             |
| Required CI check names                    | PASS           | Verified check names: Quality checks, Web export, Secret scan, Security checks                                                |
| Branch ruleset / legacy protection         | BLOCKED        | Both read endpoints returned 403 requiring an eligible plan for this private repository                                       |
| Dependency alerts and security updates     | PASS           | Alerts endpoint returned 204; automated security fixes returned enabled=true, paused=false                                    |
| GitHub secret scanning and push protection | BLOCKED        | Enable request returned 422 unavailable; alerts endpoint returned 404 disabled                                                |
| CodeQL                                     | BLOCKED        | Code scanning endpoint returned 403; compatible security workflow provided instead                                            |
| Automatic production deployment            | PASS           | No deployment workflow, environment or production secret configured; workflows inspected                                      |
| Database migration/RLS checks              | NOT APPLICABLE | No schema or backend exists at M0; mandatory at M3                                                                            |
| Native signed build/device checks          | BLOCKED        | No EAS binding, owned identifiers, signing or test-device configuration supplied                                              |

## Scope decisions

- The exact initialization spec requires runnable checks and web export, so M0 includes a minimal Expo foundation screen. Full M1 navigation/asset work and all commerce features remain pending authorization.
- The user's source specifications are preserved under `docs/specifications/` and excluded from automatic formatting. Working copies matched the source attachments' SHA256 hashes; Git normalizes line endings to LF under the repository policy.
- `LICENSE` is omitted until licensing is decided. No fabricated ownership or package/bundle identifier is committed.
- No empty asset, migration or Edge Function folders and no dummy seed SQL are created. Their responsibilities and future creation are documented.
- Hosted Supabase remains the agreed workflow. Docker is not required or installed by this work.

## Dependencies and security

The completion branch also verified a clean install using npm 12.2.0 on Node 24.19.0. The lockfile change only widens the root npm engine range; all dependency versions remain unchanged. The first retry encountered a Windows native-module lock from the preview server, which was stopped before the successful install.

The original high-severity Zod finding is addressed through the tested 4.6.7 override in ADR 0002. npm audit currently reports 15 low-severity affected dependency nodes rooted in the unpatched deepmerge advisory; zero high/critical findings. This is a passing high/critical gate, not a zero-vulnerability claim. ESLint 9 is retained for Expo plugin compatibility despite its upstream deprecation notice.

## Browser scope

The development server opened successfully. The production export was served locally and inspected at 1440, 768 and 390px. Screenshots at all widths were reviewed. Corrected markup has one h1 and two h2 headings. At every width: zero horizontal overflow, keyboard Tab reaches the setup-guide link, a visible browser focus outline remains, the target is 50px tall, and no runtime JavaScript exceptions were captured. The target document was separately verified through GitHub's contents API.

The frontend source checker reported 0 failures/0 warnings. The production browser inspector reported 0 failures/2 warnings: unused lower-page desktop space and a 32px phone title. Both are accepted for this deliberately small M0 verification screen: no invented product content fills the viewport, and the single-word title remains readable without wrapping. Market Ivory is an explicit brand requirement, so the palette-cream rule was allowed. This is not M1/M2 design acceptance; system fonts and no final mark are intentional baseline constraints.

The screen answers “What is available in this build?” with an explicit foundation notice. Its only action opens the private setup guide. This single-section baseline follows the supplied palette rather than drawing a new brand direction. No sample products or metrics are presented. Full native-device and screen-reader checks remain future work.

Local evidence (ignored diagnostics): `.work/production-browser-check/report.json`, its desktop/tablet/mobile screenshots, `.work/browser-behavior.json`, and `.work/gitleaks-staged.json`.

## Hosted evidence

Initial commit: [`2c1d6c1`](https://github.com/jonvincentdin/paninda/commit/2c1d6c1072ec53971fe801b922be92318c02e16c), `chore(init): initialize Paninda project foundation`.

- [CI run 40666950552](https://github.com/jonvincentdin/paninda/actions/runs/40666950552): **success**. Jobs: `Quality checks`, `Web export`.
- [Security run 40666950225](https://github.com/jonvincentdin/paninda/actions/runs/40666950225): **success**. Jobs: `Secret scan`, `Security checks`.
- The check-runs API confirms these exact names. Use those contexts when branch protection becomes available; they are not currently enforced required checks.
- The first GitHub Actions Dependabot updater succeeded and opened separate upgrade proposals. These are not silently merged as part of M0.
- The first [npm Dependabot run](https://github.com/jonvincentdin/paninda/actions/runs/40666951284) failed because its npm 12 updater was outside the original npm 11 engine range, and attempted React/ESLint/TypeScript upgrades conflicted with Expo's peer matrix. The follow-up allows npm 11.17–12 with strict engine checks retained and limits automatic version updates to the declared ranges (`lockfile-only`). Manifest/SDK upgrades remain subject to weekly manual review. Follow-up verification is recorded in the completion PR.
- Repository secrets and deployment environments were queried: both empty. No production deployment is enabled.

## Next milestone

M1 is not started. Await authorization to complete navigation, font loading and original app-asset setup, then follow the roadmap. No production deployment or paid-plan change was made by M0.
