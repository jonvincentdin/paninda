---
name: Paninda Clean Bright Marketplace
description: Clean bright neighborhood marketplace.
colors:
  strong: '#202723'
  accent: '#246647'
  action: '#202723'
  canvas: '#FFFFFF'
  subtle: '#F3F5F4'
  neutral: '#F3F5F4'
  successSurface: '#E8F2EC'
  warningSurface: '#FFF0CC'
  white: '#FFFFFF'
  ink: '#202723'
  muted: '#68716C'
  border: '#DCE2DE'
  danger: '#B42318'
  secondary: '#59645D'
typography:
  title:
    fontFamily: 'Manrope, system-ui, sans-serif'
    fontSize: '28px'
    fontWeight: 700
    lineHeight: '36px'
  heading:
    fontFamily: 'Manrope, system-ui, sans-serif'
    fontSize: '20px'
    fontWeight: 600
    lineHeight: '28px'
  body:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontSize: '16px'
    fontWeight: 400
    lineHeight: '26px'
  label:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontSize: '15px'
    fontWeight: 600
    lineHeight: '22px'
  caption:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontSize: '13px'
    fontWeight: 400
    lineHeight: '20px'
rounded:
  control: '8px'
  surface: '12px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  xxl: '48px'
components:
  action-primary:
    backgroundColor: '{colors.action}'
    textColor: '{colors.white}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '12px 18px'
  action-secondary:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '12px 18px'
  panel:
    backgroundColor: '{colors.neutral}'
    textColor: '{colors.ink}'
    rounded: '{rounded.surface}'
    padding: '{spacing.lg}'
  notice:
    backgroundColor: '{colors.subtle}'
    textColor: '{colors.ink}'
    rounded: '{rounded.surface}'
    padding: '{spacing.lg}'
  navigation-selected:
    backgroundColor: '{colors.subtle}'
    textColor: '{colors.strong}'
    typography: '{typography.caption}'
    rounded: '{rounded.control}'
  destination:
    textColor: '{colors.ink}'
    padding: '18px 0'
---

# Design System: Paninda

## Overview

**Creative North Star: "Clean Bright Marketplace"**

White canvas, charcoal ink and restrained deep green keep the neighborhood marketplace clear and approachable. Manrope headings and Inter reading text retain its useful character; recognizable P/storefront geometry survives in the new palette. Product imagery and quiet neutral surfaces carry the visual interest.

This records the user-approved replacement of Midnight Market on 2026-10-31, extracted from the shared theme, components, Home and navigation. Product constraints live in PRODUCT.md; the surface contract lives in docs/marketplace-redesign-brief.md. Browser evidence does not establish native-device acceptance.

**Key Characteristics:**

- White canvas, charcoal controls and restrained green identity accents.
- Manrope headings, Inter reading and control text.
- Flat neutral surfaces, image-led browsing and compact navigation.
- Visible focus, immediate feedback and text scaling.

## Colors

The frontmatter records the implemented primitives: a predominantly neutral system with a deep-green identity accent and semantic feedback surfaces.

### Primary

- **Charcoal** (strong, action, ink): text, primary actions, selected navigation and focus outlines.
- **Neighborhood Green** (accent): brand mark, selected category labels and input caret.

### Secondary

- **Success surface** and **Warning surface**: semantic badge fills with charcoal text.
- **Danger**: errors and destructive actions, always accompanied by text.

### Neutral

- **White** (canvas, white): page canvas, fields and secondary controls.
- **Soft Neutral** (subtle, neutral): image wells, panels, selected navigation and informational states.
- **Secondary text**: readable supporting copy and inactive destinations.
- **Muted**: scrollbar thumb; supporting copy uses the darker secondary token.
- **Border**: dividers and quiet control strokes.

**The Visible State Rule.** Use a written label or accessible state alongside color to communicate meaning.

## Typography

**Heading Font:** Manrope, loaded at 600 and 700.
**Body Font:** Inter, loaded at 400 and 600.

Web uses the family followed by `system-ui, sans-serif`. Until fonts load, web uses `system-ui`, iOS uses `System`, and Android uses `sans-serif`. Font loading uses swap behavior and never withholds content. Native success uses the registered family name; native device rendering still needs verification.

### Hierarchy

- **Title:** the largest heading, used for page identity. Below 600px viewport width it becomes 24px with a 32px line height.
- **Heading:** section titles, brand wordmark text and destination titles.
- **Body:** readable descriptions, capped at 600px by the shared text primitive.
- **Label:** action-link labels.
- **Caption:** navigation and supporting compact text; do not use it as a replacement for paragraph text.

The exact default sizes, line heights and weights are normative in the frontmatter. Text scaling remains enabled; do not add fixed-height text containers that clip enlarged text.

**The Reading Measure Rule.** Keep shared body copy within the 600px measure even when its surrounding panel can grow wider.

## Layout

The page canvas is centered, width 100%, capped at 1200px including equal 24px gutters. Shared pages use a 28px section gap and 40px bottom padding; compact Home uses a 20px gap and 16px top padding. Panels retain 24px padding and 16px internal gaps. The frontmatter spacing scale records shared values; page-specific composition values are not additional scale tokens.

At 900px and above, a 64px horizontal navigation bar occupies the top with matching scene padding. Below 900px, tabs move to the bottom with height max(96px, 84px * fontScale), 4px top and 8px bottom padding. Tab items retain 4px margins and at least 48px touch height. There is no desktop sidebar. Navigation safe areas still require device verification.

Configured M4 Home uses three offering columns at 1000px and above, two at 600 to 999px, and one below 600px. Columns occupy 32%, 49% or 100% of the content width respectively, with 2% horizontal and 16px vertical gaps. Store results and routed detail listings remain stacked. Search spans the available width; filter fields retain the shared readable measure and action rows wrap.

The unconfigured sample preview retains the historical four columns at 1000px and above, and two below. Each item has 8px outer padding, producing 16px gutters; square image wells contain images without cropping. Category controls wrap. Shared body text remains capped at 600px. General content rows wrap with 24px gaps and 240px minimum columns.

## Elevation & Depth

The implemented primitives use no shadows. White and soft neutral surfaces, thin borders, selected backgrounds and spacing establish grouping. M1 route-link press feedback remains opacity 0.72. M2 controls use immediate feedback: hover opacity 0.9, press 0.7 and disabled/busy 0.5. The feedback duration token is 0ms. Navigation has no decorative transition animation; do not infer a motion system from these immediate state changes.

**The Flat Surface Rule.** Preserve the scaffold's tonal grouping and borders when extending these primitives; do not add elevation to make an unchanged hierarchy appear stronger.

Dialog backdrops obscure previous context with `rgba(32,39,35,0.48)`; surface and overlay elevation remain zero. Static loading skeletons introduce no shimmer or motion.

## Shapes

Controls and selected navigation use softly rounded control corners. Panels use the larger surface radius. Destination rows use a straight bottom divider rather than a surrounding card. The P/storefront raster mark appears at 40px alongside the wordmark. Icons are SVG strokes with rounded caps and joins, usually 22px with a 1.7px stroke; action arrows are 18px. Icons supplement readable labels.

## Components

### Action links

Confident, compact route actions. Primary uses charcoal with white text; secondary uses white with a 1px border. Both use label text, an arrow, 16px between contents, a minimum 48px height and the control radius. They grow to fit content instead of enforcing a fixed height. These are links, not form-submit buttons.

Pressed opacity is 0.72. Web keyboard focus is a 3px charcoal outline offset by 3px. The current global hover rule only sets text-decoration thickness to 2px; there is no separate hover fill or transform to reproduce.

### Panels and preview notices

Calm grouping containers. Soft neutral panels and notices share the surface radius, 24px padding and 16px gaps. They are static containers without hover states or shadows. Notice copy explains unavailable capabilities rather than implying live data.

### Destination rows

A heading and supporting description form a flexible copy column with a 6px gap. An arrow follows with a 16px row gap. Rows have a minimum 96px height, 18px vertical padding and a 1px bottom border. Link press and web focus behavior match action links.

### Navigation

Home, Saved Stores, Your store and Settings remain persistent destinations. Selected tabs use soft neutral with charcoal labels and icons; inactive tabs use secondary text. Labels use caption typography. Desktop labels sit beside their icons; compact labels sit below. Expo Router supplies route selection and semantics; preserve selection on direct navigation and browser history.

### Discovery search and results (M4)

Configured Home uses the shared white SearchField across the available content width, with a visible label that follows the Stores/Products choice. Search or keyboard submission applies the typed name and area; category and availability choices update product results immediately. Filters begin collapsed behind Show filters. Area is shared across modes; category and Listed as available are product-only choices. Clear filters resets the query, area, category, availability and page. Controls wrap and retain shared keyboard and selected-state behavior.

Store results reuse flat neutral panels with a name, supplied area or Location not provided, and a View store link. Offering cards reuse those panels for product name, unit, shop, PHP price and an explicit availability statement followed by Confirm with the store. Product details and View store are separate routed actions that wrap inside the card. These are supplied listing prices and availability, not counted inventory or purchase controls. Current offering cards do not render imagery; do not substitute the fictional sample photos for real listings.

Loading text, retry alerts, explicit no-match copy and bounded page navigation distinguish loading, errors and an empty published catalog. Configured requests never fall back to sample results on an empty response or connection error.

### Store and product detail pages (M4)

Store identity, supplied description, area, hours and the Save store action precede searchable offerings. Missing area/hours are stated. Product details show identity, unit/category, supplied description, selectable identifiers and store offerings. Both routes validate identifiers and provide unavailable-record and return-to-browsing states. Store codes are selectable and explicitly do not confirm payment.

### Saved Stores (M4)

Guests see an explicit sign-in action. Signed-in lists and save controls are keyed to the current user so a session change resets their displayed state; server owner-only policies remain the authorization boundary. Store pages show checking, save/remove, busy, failure and confirmed-saved states. The list distinguishes no saved stores from loading or failure, provides removal and paging, and keeps an unavailable store removable without showing its private details. Reuse the shared panel, secondary action and alert treatments.

### Code entry (M4)

Scan or enter a code always includes a labeled manual field, supported-format hint, Open code action and Browse stores return link. Web uses paste/manual entry; the native camera path is opt-in and still requires hardware acceptance. Only validated Paninda shop/product destinations, same-origin web detail links and supported checksum-valid numeric barcodes resolve. Rejected external/payment codes, no published barcode match and lookup failures have explicit alert copy. Code lookup never implies payment or inventory confirmation.

### Sample catalog preview (historical redesign; unconfigured builds)

The 2026-10-31 sample-only Home remains available only when backend configuration is absent. Its behavior below is preview-specific, not the configured M4 discovery contract.

The preview's labeled search uses a 56px-minimum-height neutral field spanning the available content width. Category buttons have 48px minimum height and 16px horizontal padding; selection adds a neutral fill, green label and accessible pressed state. The polite result count updates when local filters change.

Sample cards use surface corners, square neutral image wells and contained images. Hover adds a neutral background; press uses shared opacity and keyboard focus uses the global outline. Opening a sample reveals an inline neutral detail panel, focuses it and scrolls it into view without animation. Closing restores focus to the originating product. Filtering clears the detail. Search and category matches operate only on fictional local fixtures; no prices, inventory, accounts or shopping are connected.

### Brand

The original P/storefront mark and Paninda heading form a horizontal group with an 8px gap. The image is decorative beside the text name. Keep supplied raster provenance with the assets rather than replacing the mark with a stock icon.

The original mark also has a monochrome SVG variant at `assets/branding/paninda-mark-mono.svg`; preserve its geometry.

### Buttons and quantity controls

M2 buttons use primary charcoal with white text, secondary white with a 1px border, or danger red with white text. All have minimum 48px width and height, 12px vertical and 18px horizontal padding, and flexible text height. Hover, pressed and disabled/busy opacity are 0.9, 0.7 and 0.5 respectively. Busy state uses static Working text and prevents activation; focus uses the shared web outline. There is no animated transition.

Quantity controls compose secondary decrement/increment buttons around a centered tabular-number value with a 32px minimum width. Their row wraps with 8px gaps. Bounds and invalid values disable the appropriate actions; these controls do not reserve inventory.

### Fields and choices

Fields retain a visible label, optional hint or announced error, and an 8px vertical gap. Their maximum width is the 600px prose measure. The white input has minimum 48px height, 8px control corners, 12px vertical and 16px horizontal padding, and a 2px secondary-color border at rest. Focus changes the border to charcoal; errors change it to danger and display explanatory text. Disabled opacity is 0.5. Input text uses bundled Inter at 16px/26px with the established platform fallback. SearchField inherits this treatment.

Choice groups wrap with 8px gaps. Choices have minimum 48px height, 12px vertical and 16px horizontal padding, a 1px border and control corners. Selected choices pair soft neutral fill with a charcoal border. Radio semantics expose checked and disabled states. Web uses roving focus, arrow keys, Home and End, skipping disabled choices.

### Status and recovery

Badges use caption text, 8px corners and 6px vertical/10px horizontal padding. Neutral pairs neutral fill with secondary text; info pairs soft neutral with charcoal; success and warning pair semantic surfaces with charcoal; danger pairs white with danger text. Labels carry meaning independently of color.

Loading, empty and error groups use 16px gaps and vertical padding. Loading announces busy state and shows static soft neutral bars, 16px high, capped at 360px, with 85% and 65% widths. Empty states can include a secondary action; error states pair an alert heading with a retry button. SyncNotice displays caller-supplied state only; it does not prove connectivity or successful synchronization.

### Confirmation dialog

Web uses an HTML dialog opened modally, with inert background, explicit Tab/Shift+Tab cycling, Escape cancellation and focus restoration. Width is `min(560px, calc(100vw - 32px))`, maximum height 85dvh, padding 24px and surface corners. The native implementation is a bottom sheet in a transparent modal, with 16px outer padding, maximum width 560px and maximum height 85%; its content scrolls. Both use white and the shared backdrop, with 16px content gaps and a wrapping action row with 8px gaps. Cancel precedes confirmation; destructive confirmation uses the danger button. Native focus, gestures and safe areas remain unverified on devices.

### Product and store displays

Product and receipt rows wrap with 16px gaps, 16px vertical padding and a 1px bottom divider. Prices use label typography and tabular numbers. PHP formatting accepts nonnegative safe-integer cents and states when a price is unavailable. Tiles use white, surface corners, 24px padding, 8px gaps and a width range of 220–400px. Optional images are contained in a full-width, 160px-high area; missing imagery is stated explicitly. Shop identity combines a 28px store icon with supplied copy.

Inventory and reservation displays reuse badges with explicit labels. Stock defaults to not verified. These are display primitives, not checkout, reservation, receipt issuance or transaction authority. The component preview uses fictional local fixtures.

## Do's and Don'ts

### Do:

- **Do** preserve the clean, bright marketplace and restrained green accent.
- **Do** use the shared text roles, readable supporting-copy color and 600px body measure.
- **Do** preserve visible keyboard focus, readable labels, text scaling and minimum 48px touch heights.
- **Do** use Saved Stores consistently and describe unavailable features honestly.
- **Do** verify native safe areas, gestures and enlarged text separately from web captures.

### Don't:

- **Don't** hide content while custom fonts load.
- **Don't** communicate status or selection through color alone.
- **Don't** replace the supplied typography, palette or original P/storefront motif with a new visual identity.
- **Don't** treat component previews, supplied status labels or display validation as a live account, verified stock or transaction authority.
