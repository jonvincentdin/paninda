# Architecture

## Foundation and boundaries

Paninda uses one Expo SDK 58 project for Android, iOS, and web. Expo Router owns routes; React Native Web renders shared primitives in the browser. Keep screen components focused on presentation and orchestration. Put business validation, data access and platform adapters outside routes.

M1 expands the M0 baseline into a customer-first application shell. The root loads fonts and validates public configuration. `(main)` owns Home, Saved Stores, Your store and Settings; `/about` describes the preview and unknown URLs offer recovery. Missing configuration leaves the preview usable; invalid configuration displays a safe setup notice. No Supabase client is initialized, database contacted, user authenticated or commerce simulated.

Shared font and breakpoint hooks keep the server export and initial browser render consistent. The SDK 58 HTML wrapper preserves Expo's server document nodes. Tabs use the router's platform-aware pressable to preserve browser modifier keys and prevent duplicate history entries; web uses full history and native uses tab history. Layout switches to a 224px side rail at 900px and otherwise uses bottom navigation.

| Location               | Responsibility                                                        |
| ---------------------- | --------------------------------------------------------------------- |
| `app/`                 | Expo Router entry routes and root layout                              |
| `src/components/`      | Shared presentation                                                   |
| `src/lib/config/`      | Public configuration validation; never privileged secrets             |
| `tests/`               | Configuration boundaries, component behavior, toolchain compatibility |
| `supabase/`            | Database workflow contract; migrations/functions begin at M3          |
| `.github/`             | CI, update automation, contribution templates and ownership           |
| `docs/specifications/` | User-supplied source requirements, preserved verbatim                 |

Feature folders, repositories and platform adapters are created as they gain real behavior, not as empty placeholders. Do not introduce global state libraries until there is a demonstrated need.

## Planned backend boundary

Clients use a public Supabase URL and publishable key. Supabase Auth establishes identity; PostgreSQL RLS enforces record access. Shop membership is checked for the specific shop on every scoped operation. Trusted functions handle inventory mutations, sale completion, reservation fulfillment and payment verification. Server-only secrets never enter Expo configuration or client bundles.

Use separate development, preview/staging and production projects when those environments are provisioned. M0 provisions none. Hosted Supabase is the default workflow; Docker is optional for local isolated testing.

## Platform behavior

Native scanning, permissions, notifications, secure session storage and file sharing need explicit adapters. Web gets manual entry fallbacks, keyboard support, responsive layouts and direct route access. Browser passing results do not establish native behavior. Windows can initiate EAS cloud builds; it cannot run Xcode or the iOS simulator.

## Decisions

Read [ADR 0001](decisions/0001-shared-expo-foundation.md) and [ADR 0002](decisions/0002-toolchain-security-compatibility.md). No state-management engine, payment provider, offline synchronization engine or production host has been selected.
