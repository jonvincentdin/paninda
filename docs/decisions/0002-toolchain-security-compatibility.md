# ADR 0002: Tested Zod override in the Expo toolchain

- Date: 2026-10-28
- Status: Accepted subject to the committed compatibility and build checks

## Problem

Expo SDK 58.0.20 resolves `@expo/cli@58.1.16`, which declares `zod:^3.25.76`. The current advisory marks versions below 4.6.6 as vulnerable to resource exhaustion. No patched Zod 3 release exists in the registry. `npm audit fix --force` proposes an obsolete Expo downgrade, which is not an acceptable foundation.

## Decision and evidence

Override Zod to patched 4.6.7. This is a deliberate exception to Expo CLI's dependency range, not an assertion that all Zod 3 APIs work unchanged in Zod 4. Inspection of this CLI version found Zod use in `DevToolsPlugin.schema.js` and `createMCPDevToolsExtensionSchema.js`: objects, strings, enums, numbers, booleans, arrays, unions, literals, readonly arrays, optional fields, URLs, strictness and descriptions.

`tests/toolchain-compatibility.test.cjs` imports those real installed Expo modules and exercises valid/invalid plugins, enum/parameter constraints, unknown-field rejection and output URL validation. The test runs in local and hosted CI. App config evaluation, package alignment, dev-server startup and web export must also pass before accepting the initial baseline. The override also reaches React Hooks lint tooling, which already declares Zod 3 or 4 support; normal lint runs exercise that path.

## Limits and removal

The tests do not prove every optional Expo tool or future native plugin is compatible. Reassess on any Expo update and before adopting native devtools/MCP plugins. Remove the override and its regression test once Expo declares a patched compatible range, rerun the full checks, and document the resulting audit. Never suppress the advisory or weaken the audit threshold to hide a failure.

The separate low-severity deepmerge advisory has no upstream patched version and remains documented in `docs/security.md`. Do not downgrade into old Expo/Jest releases merely to make an audit report smaller.
