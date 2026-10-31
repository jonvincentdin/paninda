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

M1 provides navigation, font loading, startup validation and initial app assets. M2 adds shared presentation components and a fictional, local-only component preview. Authentication, Supabase provisioning, data migrations, real store catalogs and transactions remain later work. Preview destinations must explain that boundary. Use the term Saved Stores. Docker is optional; hosted Supabase is the agreed backend workflow.

## Brand Commitments

The supplied Midnight Market identity is authoritative: warm, useful, approachable and professional. Preserve the supplied palette, Manrope headings, Inter body and the original P/storefront motif. See docs/specifications/master-project.md and docs/design-system.md.

## Evidence on Hand

The master and exact GitHub specifications, the Expo scaffold, configuration/component tests and milestone browser evidence. M2's sample products are explicitly fictional component fixtures. No customer records, real stores, product photos, metrics or testimonials are supplied.

## Product Principles

- Make the current location and next available action clear.
- Distinguish an unavailable feature from an empty live account.
- Enforce future user and shop access on the server.
- Preserve shared behavior with platform-appropriate navigation.

## Accessibility & Inclusion

Readable type, text scaling, safe areas, keyboard navigation, visible focus, accessible names and roles, sufficient contrast, and reduced-motion support. Do not use color alone for meaning.
