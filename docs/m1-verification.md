# M1 application scaffold verification

Date: 2026-10-30. Scope: the customer-first navigation scaffold authorized by the user, with initial brand assets and font foundations. M2 has not started.

## Implemented behavior

- Home, Saved Stores, Your store and Settings have selected navigation, direct web routes and browser history. About this preview and unknown-route recovery provide real return paths.
- Phone/tablet layouts use bottom navigation; widths of 900px and above use a 224px rail. Content has equal 24px gutters and a 1100px maximum column.
- Bundled Manrope and Inter load by family and weight, with visible system fallbacks. Initial server and browser layouts match before responsive/font updates.
- Public environment configuration is checked at startup. Missing configuration leaves the preview available; invalid configuration offers safe setup guidance. Values and raw exceptions are not displayed.
- Initial original icon, splash, adaptive foreground, header mark and favicon derive from the committed geometric SVG. Reproduction uses pinned resvg and embeds source provenance. No generated photograph or stock imagery is used.
- Saved Stores and seller workspace explicitly describe unavailable capabilities. No account, shop, reservation, order, payment or persistent personal data is created.

## Automated and browser evidence

The local browser report is `.work/m1-browser/report.json`; screenshots accompany it. These ignored artifacts can be regenerated with `npm run build:web`, `npm run preview:web` and `npm run test:web`. CI preserves the same browser artifacts for seven days.

Browser regression passed at 1440, 768, 390 and 320px: direct navigation and reload, selected tabs, browser Back, unknown-route recovery, visible keyboard focus, 48px minimum targets, action styling, no horizontal document overflow and no captured runtime exceptions. A separate blocked-font/reduced-motion scenario retains readable content and working navigation.

The checks exposed and corrected three integration issues: the SDK 58 custom HTML document must preserve server head/body nodes; responsive and font initialization must match static HTML; custom tab pressables must preserve platform-aware link handling to avoid duplicate history entries. See [Expo static rendering](https://docs.expo.dev/router/web/static-rendering/) and [SDK 58 migration](https://docs.expo.dev/router/migrate/sdk-57-to-58/).

Local command results: formatting, lint, strict TypeScript, security lint, Expo compatibility/configuration and web export passed. Tests passed: 25 Jest component/configuration tests and three Node toolchain tests. Expo Doctor passed all 20 checks. `npm start -- --port 8081` started Metro successfully. Dependency audit reported 15 low-severity transitive findings and zero high/critical findings; the existing Expo compatibility policy remains in force rather than accepting the audit's breaking downgrade. `git diff --check` passed.

## Design workflow

Applied project-local Impeccable 4.7.0 and Design Taste v2. The user deferred the available Impeccable update. Product truth is in `PRODUCT.md`; the direction contract is in `docs/m1-design-brief.md`. Design Taste selected editorial-greeting with seed 1355810408, retaining the mandated palette and typography.

Impeccable's changed-target detector returned no findings. Asset provenance scan checked five rasters with none missing. Design Taste's browser inspection allowed only `palette-cream` because Market Ivory is mandatory. The independent reviewer dispositioned its 320px edge-text and covered-text findings against the captures: the tab label is inset within its full-width container, and a title clipped after scrolling inside the page's contained ScrollView is not an initial-viewport overlap. No broad exclusion hides them.

The independent finish review requested one material correction: limit expanded-layout paragraph measure. Shared body text now has a 600px maximum width while panels and the page canvas retain their widths. Its verdict pass returned **ship**, scoring that correction resolved with mobile wrapping intact. One malformed Settings screenshot was recaptured from a settled direct route; the reviewer confirmed all 17 captures valid. This verdict covers the scored web fixes, not a new whole-surface or native-device approval.

## Platform and external limitations

Browser results are Chromium evidence, not Android/iOS device acceptance or a screen-reader audit. Native icon masking, splash rendering, safe-area behavior, gestures and system text scaling still need native preview builds and devices. No EAS project, application identifiers, signing credentials, database or production hosting is invented or provisioned. Docker remains optional.

The private-repository governance limitations recorded in M0 remain applicable. No deployment or public release is part of M1. Authentication and real store data begin only in their authorized milestones.

## Reversal

Revert the M1 feature commit to restore the previous baseline. No data migration or backend rollback is required.
