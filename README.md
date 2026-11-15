# Paninda

Paninda is a browser marketplace for neighborhood stores. The active application is React/Vite, with Supabase providing authentication, row-level authorization, discovery, Saved Stores, seller roles, inventory and audit-safe mutations.

## Milestone status

| Track | Status | Evidence |
| --- | --- | --- |
| W0 web foundation | Complete | React/Vite application and responsive frontend |
| W1 backend | Complete | Supabase M3-M5 schema, generated types, browser service layer, hosted Auth URLs and backend tests |
| W1 frontend integration | Complete; optional-email Auth toggle pending approval | Role-separated Customer/Seller auth with Settings-based email verification, discovery, Saved Stores, seller reads/commands and title-only scanning consume the Supabase service layer |
| M6 reservations | Not started | Presentation only; no reservation backend has been added |

See [W1 frontend status](docs/W1_FRONTEND_STATUS.md) and [W1 backend status](docs/W1_BACKEND_STATUS.md) for the verified boundaries.

## Setup

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Set only the public project URL and publishable key in `.env.local`. Never expose a Supabase secret or service-role key in `VITE_*` configuration.

## Supabase CLI

The repository pins Supabase CLI `2.122.0`. The development project is `paninda-development` (`wpmcwstoyzrcucmlxhgg`). Verify the target before any write:

```powershell
npx.cmd supabase login
npx.cmd supabase link --project-ref wpmcwstoyzrcucmlxhgg
npm.cmd run db:dry-run
npm.cmd run db:lint
npm.cmd run db:types
```

The seven M3-M5 migrations are under `supabase/migrations`. Shared migrations are immutable; use a reviewed forward migration for future changes.

## Backend verification

```powershell
npm.cmd run backend:check
```

This runs ESLint, browser-backend contract tests, PostgreSQL RLS/integrity tests and the production Vite build. `npm.cmd run db:dry-run` and `npm.cmd run db:lint` add live Supabase CLI verification.

When the public Supabase variables are present, the visible M3-M5 screens use hosted data. Without them, the application deliberately keeps the original local UI preview so frontend review remains possible; the preview is not presented as persisted data.

## Product photo search

`services/recognition` contains the PaddleClas PP-ShiTuV2 search-only service. It returns only a catalog title or `null`; it cannot create products, prefill product forms, publish offerings or change stock. Product creation remains manual.

The model weights and isolated Python runtime are external development assets. Follow [the recognition service guide](services/recognition/README.md) to run it locally. Public hosting and real-product accuracy remain release work.
