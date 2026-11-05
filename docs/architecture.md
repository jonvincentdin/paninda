# Architecture

## Foundation and boundaries

Paninda uses one Expo SDK 58 project for Android, iOS, and web. Expo Router owns routes; React Native Web renders shared primitives in the browser. Keep screen components focused on presentation and orchestration. Put business validation, data access and platform adapters outside routes.

The root loads fonts and validates public configuration. `(main)` owns Home, Saved Stores, Your store and Settings; `/account` owns the M3 account flow. Missing configuration leaves guest browsing usable; invalid configuration displays a safe setup notice. After mount, AuthProvider initializes a singleton Supabase client only for valid public configuration. Session events update the account UI, with a generation/event guard against stale restoration. Client session state is presentation, never authorization; RLS governs records.

Shared font and breakpoint hooks keep the server export and initial browser render consistent. The SDK 58 HTML wrapper preserves Expo's server document nodes. Tabs preserve browser modifier keys and history. The approved redesign uses horizontal desktop navigation at 900px and bottom navigation on narrower screens. Account forms inherit existing tokens and controls.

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

M5 photo search uses a separate Python CPU service backed by PaddleClas PP-ShiTuV2.
The Expo client submits photos only on an explicit action. The service authenticates
seller operations, compresses reference images, stores private JPEGs and indexes
each saved view. Query images are transient. Recognition reads only permitted
catalog references and returns a title for fuzzy database search. Model output
never creates products or changes stock. Privileged credentials remain server-only;
Vercel's static frontend does not run the model. See
[service setup and boundaries](../services/recognition/README.md).

Read [ADR 0001](decisions/0001-shared-expo-foundation.md) and [ADR 0002](decisions/0002-toolchain-security-compatibility.md). No state-management engine, payment provider, offline synchronization engine or production host has been selected.
