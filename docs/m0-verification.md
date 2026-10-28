# M0 verification record

Date: 2026-10-28 (Asia/Singapore). Scope: inspection and private GitHub foundation. This record distinguishes local verification from hosted checks and external capabilities.

## Before the initial push

| Requirement                                | Result         | Evidence                                                                                                                      |
| ------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Correct local root                         | PASS           | `E:/Github/Paninda`; newly initialized Git repository, branch `main`                                                          |
| Repository identity and visibility         | PASS           | `jonvincentdin/paninda`; private; authenticated owner has ADMIN access                                                        |
| Correct origin                             | PASS           | `https://github.com/jonvincentdin/paninda.git`; no embedded credentials                                                       |
| Default branch                             | PASS           | Repository API reports `main`; first commit/push still pending in this version of the report                                  |
| Initial commit                             | BLOCKED        | Pending final staged review and pre-push secret scan                                                                          |
| Initial commit secret scan                 | BLOCKED        | Gitleaks 8.30.1 downloaded and SHA256-verified; scan follows staging                                                          |
| Meaningful required files                  | PASS           | Source, tests, configuration, templates, policies, documentation and preserved original specifications inspected              |
| Secret/build ignore rules                  | PASS           | Git ignores environment files, signing material, dependencies, export output and diagnostics; `.env.example` remains included |
| `npm ci`                                   | PASS           | Clean install of the committed lockfile on Node 24.19.0 / npm 11.17.0                                                         |
| Formatting                                 | PASS           | `npm run format:check`                                                                                                        |
| Lint and security lint                     | PASS           | `npm run lint`; `npm run security:lint`                                                                                       |
| TypeScript                                 | PASS           | `npm run typecheck` after configuring Jest types                                                                              |
| Tests                                      | PASS           | 18 Jest tests across two suites; three Node compatibility tests; configuration module coverage 100%                           |
| Expo validation                            | PASS           | `npm run check:expo`; `expo-doctor` 20/20 checks                                                                              |
| Production web export                      | PASS           | `npm run build:web`; static output generated in `dist/`                                                                       |
| GitHub Actions runs                        | BLOCKED        | Initial push has not yet occurred in this version of the report                                                               |
| Required CI check names                    | BLOCKED        | Await successful GitHub check runs; do not configure names based only on YAML                                                 |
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

The original high-severity Zod finding is addressed through the tested 4.6.7 override in ADR 0002. npm audit currently reports 15 low-severity affected dependency nodes rooted in the unpatched deepmerge advisory; zero high/critical findings. This is a passing high/critical gate, not a zero-vulnerability claim. ESLint 9 is retained for Expo plugin compatibility despite its upstream deprecation notice.

## Browser scope

The development server opened successfully. The baseline was inspected and screenshots reviewed at 1440, 768 and 390px. The initial report identified heading levels, which were corrected. The Market Ivory background follows the user-specified brand; system fonts and a deliberately small foundation screen are M0 limitations. Final production browser results and hosted run links will be appended after the initial push.
