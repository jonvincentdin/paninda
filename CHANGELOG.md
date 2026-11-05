# Changelog

Use semantic versioning once releases begin. Unreleased changes do not imply deployed functionality.

## Unreleased

### Changed

- User-selected clean, bright marketplace theme replaces Midnight Market: white canvas, charcoal controls, restrained green, horizontal desktop navigation and responsive product grid.
- Home supports search, categories and accessible details over four unpriced fictional products with generated sample imagery; no live commerce or account data is implied.
- Expo-compatible updates include Expo 58.0.23, Router 58.0.30, safe-area context 5.11.1 and the camera adapter. Toolchain validation tests follow the CLI's moved JSON Schema/MCP APIs without removing negative cases.

### Added

- M5 inventory-first seller workspaces, shop ownership/team controls, integer stock
  movements, optimistic revisions, idempotent retries and immutable audit history.
- Up to eight compressed product reference photos, private Storage/RLS, and a local
  PaddleClas CPU service indexing every saved photo for similar-name search.
- Product scanning now searches only. Product creation stays manual; barcode entry
  and scan-to-prefill UI are superseded. No Qwen/Ollama integration remains.

- M4 published store/product discovery, server-side search/filtering, shop prices,
  owner-isolated Saved Stores, canonical GTIN identifiers and safe code entry.
- Opt-in native camera adapter with manual web fallback; camera hardware acceptance
  remains pending. Hosted discovery/RLS tests clean up disposable fixtures, and
  synthetic browser contracts cover four widths.

- M3 account registration/sign-in/sign-out, session restoration, native secure storage and configuration-aware recovery.
- Identity migration and isolated PostgreSQL RLS tests for profiles and shop memberships. Hosted migration and live Auth/RLS tests pass; real inbox confirmation and browser authentication pass; native acceptance remains pending.

- M2 accessible component library and fictional interactive preview for controls, product displays, feedback and confirmation.
- Keyboard selector/dialog verification, component interaction tests, monochrome brand asset and API documentation.

- M1 customer-first Home, Saved Stores, seller workspace preview, Settings, preview information and unknown-route recovery.
- Responsive bottom/side navigation, bundled Manrope/Inter with fallbacks, initial Midnight Market tokens, icon and splash assets.
- Project-local Impeccable and Design Taste skills, product/design context and browser regression checks.

- M0 private repository foundation, contribution rules, issue and PR templates, and owner mapping.
- Minimal Expo SDK 58 baseline for Android/iOS/web configuration and web export validation.
- Typed public configuration validation with missing/invalid setup feedback and boundary tests.
- Formatting, lint, strict TypeScript, unit/component tests, security checks and GitHub Actions workflows.
- Architecture, setup, database, design, deployment, testing, and governance documentation.

### Limitations

- Hosted Supabase development is provisioned; EAS release builds, signing and public
  app/recognition hosting are not. Native hardware and real-product accuracy need validation.
- Reservations, POS, payments and receipts remain future milestones.
- Private branch rulesets and GitHub's advanced scanning features are unavailable under the verified repository capabilities; manual policies are documented.
