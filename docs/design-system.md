# Clean bright marketplace design direction

## Source and current scope

The user-selected marketplace direction on 2026-10-31 supersedes Midnight Market for current visuals. Original specifications and M1/M2 briefs remain historical. [DESIGN.md](../DESIGN.md) records implemented tokens and shared rules; [the redesign brief](marketplace-redesign-brief.md) records this surface contract; [components](components.md) documents retained APIs.

White canvas, charcoal controls, soft neutral image wells and restrained green replace cream, lavender and the desktop sidebar. Manrope 600/700, Inter 400/600 and the original P/storefront geometry remain. Normative tokens live in DESIGN.md and src/theme/tokens.ts; the schema-v2 .impeccable/design.json adds component previews and interaction metadata.

## Component principles

Keep product names, categories, destinations and current state easy to scan. Preserve minimum 48px targets, visible keyboard focus, text scaling and readable contrast. Use Saved Stores consistently. Shared controls retain their accessible states, confirmation and recovery behavior under the new palette.

## App shell and preview boundary

The centered canvas is capped at 1200px with 24px gutters. Desktop uses top navigation from 900px; compact layouts use bottom tabs. Home has labeled search, wrapping category filters, a four-column catalog from 1000px and two columns below. Local filtering updates the result count. Sample details reveal inline, scroll into view and receive focus; closing restores focus to the selected product.

Four unpriced fictional samples use disclosed AI-generated catalog imagery. They demonstrate presentation and local interaction only. Authentication, real catalogs, inventory, persistence and transactions are not connected. Both project-local frontend skills apply; native device behavior and safe-area acceptance remain separate from browser verification.
