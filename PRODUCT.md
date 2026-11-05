# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

One shared Expo/React Native application for Android, iOS and responsive web. Native behavior must be verified on devices separately from browser behavior.

## Users

Customers of neighborhood stores in the Philippines, plus store owners and staff. On 2026-10-30 the user confirmed customer-first navigation with Saved Stores and an explicitly marked seller workspace preview.

## Product Purpose

Connect customers with neighborhood stores and, in later milestones, support shop discovery, inventory, reservations, sales and receipts.

## Operating Context

Customers may use phones for quick visits; sellers may work from phones or larger screens. The master brief anticipates unreliable connections. No live stock, successful payment or transaction may be inferred from client-side state.

## Capabilities and Constraints

M1 provides navigation, font loading, startup validation and initial app assets. M2 adds shared presentation components and a fictional, local-only component preview. The user-requested redesign adds Home search, category filters and details over four unpriced sample products; this is a design demonstration, not live shop discovery. M3 implements account flows, session storage and initial identity migrations with isolated policy tests. A dedicated hosted development project is linked and migrated; live Auth and RLS tests pass. Real inbox confirmation and browser authentication pass; native-device acceptance remains outstanding. M4 adds published store/product discovery, shop prices, Saved Stores and safe code entry. Hosted catalog tables are implemented and empty until trusted records are supplied. M5 adds seller editing, shop roles, inventory/history and up to eight compressed reference photos per product. PaddleClas photo matching is search-only for customers and sellers; adding products remains manual. Live local recognition and hosted photo permissions are verified with synthetic fixtures. Real-product accuracy, native hardware acceptance and public recognition hosting remain outstanding. Reservations, POS and transactions remain later milestones. Stop after M5. Use the term Saved Stores. Docker is optional; hosted Supabase is the agreed backend workflow.

## Brand Commitments

On 2026-10-31 the user replaced Midnight Market with a clean, bright marketplace featuring prominent search and product browsing. White surfaces, dark ink, restrained green, compact navigation and product imagery replace the cream/lavender palette and desktop sidebar. Preserve Manrope headings, Inter body and the original P/storefront motif's recognizable shape. The original specification remains historical; the user's redesign instruction takes precedence.

## Evidence on Hand

The master and exact GitHub specifications, the Expo scaffold, configuration/component tests and milestone browser evidence. M2's sample products are explicitly fictional component fixtures. Four AI-generated, unbranded catalog images support the redesigned Home; these do not represent real stock. No customer records, real stores, seller-supplied product photos, metrics or testimonials are supplied.

## Product Principles

- Make the current location and next available action clear.
- Distinguish an unavailable feature from an empty live account.
- Enforce future user and shop access on the server.
- Preserve shared behavior with platform-appropriate navigation.

## Accessibility & Inclusion

Readable type, text scaling, safe areas, keyboard navigation, visible focus, accessible names and roles, sufficient contrast, and reduced-motion support. Do not use color alone for meaning.
