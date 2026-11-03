# Paninda

Paninda is a shared Android, iOS, and web application for neighborhood stores and customers in the Philippines, including sari-sari stores.

**Current stage: M3 authentication and database foundation implemented and verified on web and hosted development.** The clean, bright marketplace remains the approved design. Account access now supports registration, sign-in, session restoration and sign-out when a development backend is configured. Profile/shop/membership migrations are applied to dedicated development Supabase; isolated and hosted permission tests pass. Real email confirmation and connected-browser authentication pass; native-device acceptance remains pending. Home still uses four clearly labeled sample products. Live shopping and seller operations remain future work. See [M3 verification](docs/m3-verification.md), [hosted setup](docs/m3-setup.md), [redesign verification](docs/marketplace-redesign-verification.md) and the [component library](docs/components.md).

## Intended product

- Customer shop discovery, product search, Saved Stores, and QR entry points.
- Shop-scoped seller membership, inventory, and auditable stock adjustments.
- Reservations, partial fulfillment, POS, protected receipts, and transaction history.
- A shared Supabase backend with RLS, trusted transactions, and separate environments.

These are planned capabilities, not claims of existing functionality. See the [master specification](docs/specifications/master-project.md) and [milestone roadmap](docs/roadmap.md).

## Stack and architecture

Expo SDK 58, React Native 0.88, React 19.3, Expo Router, React Native Web, strict TypeScript, npm, Jest with `jest-expo`, ESLint, Prettier, and GitHub Actions. Supabase Auth handles configured account sessions; PGlite runs isolated SQL policy tests without Docker.

Routes live in `app/`, screen content in `src/screens/`, shared presentation in `src/components/`, theme foundations in `src/theme/`, and configuration in `src/lib/config/`. Features and platform adapters will be added when they have real behavior. Read [architecture](docs/architecture.md) and [ADR 0001](docs/decisions/0001-shared-expo-foundation.md).

## Start locally

Prerequisites: Node **24.19.0**, npm **11.x**, Git, and VS Code or another editor. Docker and Android Studio are not required for the standard hosted-backend/cloud-build workflow.

```powershell
git clone https://github.com/jonvincentdin/paninda.git
cd paninda
npm.cmd ci
npm.cmd run web
```

If already working in this checkout, skip cloning. Run `npm.cmd start` for the Expo dev server. `npm.cmd run android` launches an available Android target. `npm.cmd run ios` needs an iOS simulator on macOS; Windows cannot run that simulator. For physical-device/cloud builds see [deployment](docs/deployment.md).

The foundation opens without environment variables. When a **development** Supabase project exists:

```powershell
Copy-Item .env.example .env.local
```

Replace its placeholders locally with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from Supabase project settings. Never enter secret/service-role keys. Restart Expo after changing configuration. These public values are bundled into the app and are not authorization controls. Read [setup](docs/development-setup.md) and [security](docs/security.md).

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:ci
npm.cmd run check:expo
npm.cmd run build:web
npm.cmd run security:lint
npm.cmd run security:audit
git diff --check
```

Use `npm.cmd run format` to format source and `npm.cmd test -- --runInBand` for tests without coverage. Web export writes `dist/`; it does not deploy anything. See [testing](docs/testing.md) for the limits of each check.

After exporting, run `npm.cmd run preview:web` and, in another terminal, `npm.cmd run test:web`. The browser check uses an installed Chrome, Edge or Chromium and writes local screenshots and a report under `.work/m1-browser/`. Regenerate the initial icon and splash assets with `npm.cmd run assets:generate`.

Run `npm.cmd run test:design` for shared component behavior and `npm.cmd run test:marketplace` for sample search, combined filters, empty recovery, product-detail reveal/focus and image containment. The latter stores evidence in `.work/marketplace-browser/`.

## Builds and database

After Expo account/project setup, confirmed application identifiers and signing configuration, an Android test APK uses `npx.cmd eas-cli@latest build --platform android --profile preview`; a production AAB uses `--profile production`. iOS cloud builds use `--platform ios` with the appropriate profile and Apple credentials. These builds have **not** been produced in M0. [Build and web deployment guide](docs/deployment.md).

The M3 identity migration is versioned under `supabase/migrations/`. The identity migration is applied to development; see M3 verification for acceptance evidence. The normal workflow uses hosted development Supabase; Docker is optional. Run `npm.cmd run test:rls` for isolated policy tests and follow the [database guide](docs/database.md) before applying migrations.

## Project documentation

- [GitHub workflow and account limitations](docs/github-workflow.md)
- [Development setup](docs/development-setup.md)
- [Architecture](docs/architecture.md), [database](docs/database.md), [design system](docs/design-system.md)
- [Testing](docs/testing.md), [deployment](docs/deployment.md), [release checklist](docs/release-checklist.md)
- [Contributing](CONTRIBUTING.md), [security reporting](SECURITY.md), [changelog](CHANGELOG.md)
- [Exact repository specification](docs/specifications/github-initialization.md)

No project license has been selected. There is intentionally no `LICENSE` file; an open-source license must not be inferred from the framework's license.
