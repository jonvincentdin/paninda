# M5 design verification

Reviewed 2026-11-05 as an ordinary extension of the approved Clean Bright Marketplace. The Impeccable finish reviewer returned **SHIP for the reviewed web scope**, with no material UI correction requested. This report records the design comparison; it is not a native acceptance or production release approval. Stop after M5.

## Incumbent system comparison

`DESIGN.md`, `.impeccable/design.json`, `PRODUCT.md` and `docs/m5-seller-brief.md` were compared with `src/theme/tokens.ts`, shared UI/controls, `src/screens/seller.tsx`, `seller-inventory.tsx`, `seller-management.tsx`, `scan.tsx`, and the product-photo/search components.

- Palette: white canvas, charcoal text/actions and restrained green identity remain consistent with the incumbent tokens. Semantic error and status colors remain accompanied by text.
- Typography: Manrope titles/headings and Inter body/labels/captions retain the established ramp. Shared body copy retains its 600px measure and the small-screen title reduction.
- Layout: the existing page gutters, wrapping rows, flat surfaces, control corners and minimum 48px controls are reused. Inventory rows explicitly stack below 600px; photo tiles cap their width to the available container.
- Named rules: Visible State, Reading Measure and Flat Surface remain applicable. Seller workflows introduce no new shadows, decorative motion, palette or type system.
- System ownership: `DESIGN.md` and `.impeccable/design.json` are preserved. M5 surface-specific behavior belongs in its brief and this verification report, not a replacement visual world.

## Seller workflow comparison

The workspace keeps the selected shop name and membership role above Inventory, Shop details, Team and History. Inventory is the default working section and leads with product search rather than metrics. The shop picker distinguishes an empty account from an unavailable workspace. Stock counts, availability and PHP prices have explicit labels; product editors separate stock, listing, identity, photos and movement history.

Product creation remains manual. Customer photo search provides an editable title and an explicit Search products action. Seller photo search feeds only a recognized title into the selected shop's inventory search. Neither flow creates a product or changes stock. Typing remains available, and missing recognition configuration, timeout and other errors have explanatory copy.

Reference-photo management explains the eight-photo limit, compression and metadata removal. The editor exposes photo management only for non-staff members of the catalog-owning shop. Photo count, preview, deliberate save, removal confirmation and refresh/recovery use shared controls and text states. This visibility comparison does not establish server authorization; policy and hosted checks are tracked separately in `m5-verification.md`.

## Browser evidence and review boundary

The recorded `.work/m5-browser/report.json` reports passing browser runs at 1440, 768, 390 and 320px. Its stated scope is synthetic model and Supabase responses with real photo conversion. The finish reviewer reported readable corrected mobile captures and no material visual fix.

The documenter directly inspected `inventory-320.png` and `reference-photos-390.png`: shop identity, wrapped section controls, labeled search, readable supporting copy, contained reference images and bottom navigation match the incumbent language. The 320px first viewport prioritizes shop context and search; inventory results require scrolling. A static image does not establish keyboard behavior, enlarged text acceptance or native safe-area correctness.

Historical `prefilled-product-*.png` files in the evidence directory are not accepted evidence for the current manual-create contract. The current source and manual-product/photo-search captures supersede that abandoned flow.

## Drift not canonized

The existing sidecar still includes a historical Search sample products snippet with the sample preview's neutral fill and 56px minimum height; current shared fields use the white treatment and 48px minimum recorded in `DESIGN.md`. This is inherited preview documentation, not a new M5 control rule, and was left unchanged within this ordinary-extension scope.

The existing `DESIGN.md` Code entry (M4) paragraph describes the prior scan screen, while the current `scan.tsx` implements photo-to-name search. This surface-description drift is recorded here without rewriting the incumbent token document. No new durable visual token change was found in the reviewed M5 surfaces.

## Remaining acceptance

Native hardware camera behavior, permission flows, safe areas, gestures and text scaling remain unverified on Android/iOS devices. Real-product recognition accuracy is unverified; synthetic image integration is not accuracy evidence. Public recognition hosting remains separate from this local implementation and web review. M6 reservations, POS and payment behavior are outside this report and must not start automatically.
