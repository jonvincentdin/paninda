# Architecture

## Foundation and boundaries

Paninda uses one Expo SDK 58 project for Android, iOS, and web. Expo Router owns routes; React Native Web renders shared primitives in the browser. Keep screen components focused on presentation and orchestration. Put business validation, data access and platform adapters outside routes.

M0 contains only a foundation screen and a typed, side-effect-free public configuration parser. It does not initialize Supabase, contact a database, authenticate a user, or simulate commerce. A minimal runnable baseline is necessary to make the initialization specification's typecheck, component test and web-export CI jobs real. M1 remains responsible for the full application scaffold and navigation.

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
