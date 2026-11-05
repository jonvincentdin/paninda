# Milestone roadmap

Follow the user-supplied master specification in order. Deliver real behavior, tests, documentation and accurate limitations at every stage. Obtain authorization before moving beyond the current milestone.

| Milestone | Scope                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| M0        | Inspect tools; initialize private repository, governance, docs, CI and a runnable validation baseline        |
| M1        | Complete Expo application scaffold, navigation, startup configuration, fonts and initial app assets          |
| M2        | Midnight Market tokens, reusable accessible components, original branding and responsive visual verification |
| M3        | Hosted Supabase auth, session lifecycle, schema/migrations, RLS and authorization tests                      |
| M4        | Shop/product discovery, Saved Stores, identifiers and platform-aware QR entry                                |
| M5        | Multiple-shop seller management, staff roles, inventory and audit history                                    |
| M6        | Reservations, state transitions, alternatives, partial fulfillment and concurrency safety                    |
| M7        | POS, atomic sales, payment-verification boundary and private receipts                                        |
| M8        | Notifications, retry/recovery and justified offline behavior                                                 |
| M9        | Cross-platform release validation, security review, deployment and recovery                                  |

The exact repository specification overlaps M1 by requiring runnable scripts and a web build during initialization. M0 includes only the baseline needed to verify those requirements; it does not count the full M1/M2 deliverables as finished.

M1 implements the customer-first scaffold confirmed by the user, with initial brand assets and font/token foundations sufficient for navigation. Evidence and platform limitations are recorded in [M1 verification](m1-verification.md). M2 follows the user's authorization after M1 was committed and pushed; its component library and verification are tracked in [M2 verification](m2-verification.md). M3 was authorized on 2026-11-02 after the redesign was pushed. Its implementation and hosted verification are tracked in [M3 verification](m3-verification.md).

Before M3, the user requested a replacement theme and layout, selecting a clean, bright marketplace with prominent search and product browsing. This revises the M1/M2 presentation rather than advancing milestones. The [redesign brief](marketplace-redesign-brief.md) supersedes Midnight Market's visual requirements; [verification](marketplace-redesign-verification.md) tracks the local-only sample catalog and current evidence.

M4 was authorized on 2026-11-04. Historical discovery, Saved Stores and code entry evidence is tracked in [M4 verification](m4-verification.md). M5 implements seller inventory, roles/history, compressed multi-photo references and search-only PaddleClas recognition; see [M5 verification](m5-verification.md). The user explicitly requires stopping after M5. M6 is not authorized.
