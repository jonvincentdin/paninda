---
name: Paninda Midnight Market
description: Warm, useful, approachable and professional.
colors:
  plum: '#211B2B'
  tangerine: '#FF8748'
  ivory: '#FFF7EC'
  lavender: '#E9E2EB'
  white: '#FFFFFF'
  ink: '#28232D'
  muted: '#746C77'
  border: '#E7E0D9'
  danger: '#B42318'
  secondary: '#625967'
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
  control: '12px'
  surface: '16px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  xxl: '48px'
components:
  action-primary:
    backgroundColor: '{colors.tangerine}'
    textColor: '{colors.ink}'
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
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.surface}'
    padding: '{spacing.lg}'
  notice:
    backgroundColor: '{colors.lavender}'
    textColor: '{colors.ink}'
    rounded: '{rounded.surface}'
    padding: '{spacing.lg}'
  navigation-selected:
    backgroundColor: '{colors.lavender}'
    textColor: '{colors.plum}'
    typography: '{typography.caption}'
    rounded: '{rounded.control}'
  destination:
    textColor: '{colors.ink}'
    padding: '18px 0'
---

# Design System: Paninda

## Overview

**Creative North Star: "Midnight Market"**

Warm, useful, approachable and professional. The supplied identity pairs Manrope headings and Inter body copy with the original P/storefront motif. Flat surfaces and compact rows keep destinations readable; color and visible interaction states provide emphasis.

This records the implemented M1 foundations and approved M2 component expansion in `src/theme/tokens.ts`, `src/theme/fonts.tsx`, `src/components/ui.tsx`, `app/+html.tsx` and `app/(main)/_layout.tsx`. M2 components live in `src/components/design-system/`; their API contracts are in `docs/components.md`. Product commitments live in `PRODUCT.md`; surface directions live in `docs/m1-design-brief.md` and `docs/m2-design-brief.md`. Web review does not establish native-device behavior.

**Key Characteristics:**

- Warm canvas with restrained accent surfaces.
- Manrope headings, Inter reading and control text.
- Flat panels, compact destination rows and an original P/storefront mark.
- Adaptive navigation, visible focus and text scaling.

## Colors

Midnight Market combines warm neutrals, dark plum and a clear tangerine action accent. The frontmatter records the colors used by the current scaffold; additional reserved brand swatches remain in the source theme.

### Primary

- **Tangerine** (`tangerine`): primary navigation actions and web text selection.
- **Midnight Plum** (`plum`): active navigation, outline icons and web focus outlines.

### Secondary

- **Lavender Mist** (`lavender`): preview notice surfaces, informational badges and selected navigation backgrounds.
- **Harvest Gold** (`gold`): warning badges.
- **Sage** (`sage`): success badges.

### Neutral

- **Market Ivory** (`ivory`): page, navigation and browser canvas.
- **White** (`white`): panels, fields and secondary actions.
- **Neutral** (`neutral`): neutral status badges.
- **Ink** (`ink`): ordinary text.
- **Secondary text** (`secondary`): readable supporting copy and inactive navigation.
- **Muted** (`muted`): web scrollbar thumb; do not substitute it for the darker supporting-copy color on tinted surfaces.
- **Border** (`border`): quiet row dividers, secondary-action strokes and navigation edges.
- **Danger** (`danger`): invalid fields, error messages, danger badges and destructive buttons. Meaning is always accompanied by text.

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

The page canvas is centered, width 100%, capped at 1100px including 24px padding on each side. The rail occupies separate viewport space. Page sections have a 28px gap and 40px bottom padding; panels have 24px padding and 16px internal gaps. The exported spacing scale is recorded above; these existing composition values are not a new spacing scale.

At widths of 900px and above, navigation uses a 224px left rail with 12px padding. Below 900px it moves to the bottom. Compact navigation height is `max(96px, 84px * fontScale)`, with 4px top and 8px bottom padding. Tab items have 4px margins and a minimum 48px touch height. Preserve adaptive height when text grows.

Wrapping content rows use 24px gaps, with main and side columns at a 2:1 flex ratio and a 240px minimum width each. Body measure is independent of the canvas width. Navigation uses safe-area handling from its platform navigation container; device verification remains separate.

## Elevation & Depth

The implemented primitives use no shadows. White and lavender surfaces against ivory, thin borders, selected backgrounds and spacing establish grouping. M1 route-link press feedback remains opacity 0.72. M2 controls use immediate feedback: hover opacity 0.9, press 0.7 and disabled/busy 0.5. The feedback duration token is 0ms. Navigation has no decorative transition animation; do not infer a motion system from these immediate state changes.

**The Flat Surface Rule.** Preserve the scaffold's tonal grouping and borders when extending these primitives; do not add elevation to make an unchanged hierarchy appear stronger.

Dialog backdrops obscure previous context with `rgba(33,27,43,0.48)`; surface and overlay elevation remain zero. Static loading skeletons introduce no shimmer or motion.

## Shapes

Controls and selected navigation use softly rounded control corners. Panels use the larger surface radius. Destination rows use a straight bottom divider rather than a surrounding card. The P/storefront raster mark appears at 40px alongside the wordmark. Icons are SVG strokes with rounded caps and joins, usually 22px with a 1.7px stroke; action arrows are 18px. Icons supplement readable labels.

## Components

### Action links

Confident, compact route actions. Primary uses tangerine; secondary uses white with a 1px border. Both use label text, an arrow, 16px between contents, a minimum 48px height and the control radius. They grow to fit content instead of enforcing a fixed height. These are links, not form-submit buttons.

Pressed opacity is 0.72. Web keyboard focus is a 3px plum outline offset by 3px. The current global hover rule only sets text-decoration thickness to 2px; there is no separate hover fill or transform to reproduce.

### Panels and preview notices

Calm grouping containers. White panels and lavender notices share the surface radius, 24px padding and 16px gaps. They are static containers without hover states or shadows. Notice copy explains unavailable capabilities rather than implying live data.

### Destination rows

A heading and supporting description form a flexible copy column with a 6px gap. An arrow follows with a 16px row gap. Rows have a minimum 96px height, 18px vertical padding and a 1px bottom border. Link press and web focus behavior match action links.

### Navigation

Home, Saved Stores, Your store and Settings are persistent destinations. Selected tabs use lavender with plum labels and icons; inactive tabs use secondary text. Labels use caption typography. The wide rail and compact bottom bar share the same destinations and minimum touch height. Expo Router supplies route selection and semantics; preserve the current destination state when navigating directly or through browser history.

### Brand

The original P/storefront mark and Paninda heading form a horizontal group with an 8px gap. The image is decorative beside the text name. Keep supplied raster provenance with the assets rather than replacing the mark with a stock icon.

The original mark also has a monochrome SVG variant at `assets/branding/paninda-mark-mono.svg`; preserve its geometry.

### Buttons and quantity controls

M2 buttons use primary tangerine, secondary white with a 1px border, or danger red with white text. All have minimum 48px width and height, 12px vertical and 18px horizontal padding, and flexible text height. Hover, pressed and disabled/busy opacity are 0.9, 0.7 and 0.5 respectively. Busy state uses static Working text and prevents activation; focus uses the shared web outline. There is no animated transition.

Quantity controls compose secondary decrement/increment buttons around a centered tabular-number value with a 32px minimum width. Their row wraps with 8px gaps. Bounds and invalid values disable the appropriate actions; these controls do not reserve inventory.

### Fields and choices

Fields retain a visible label, optional hint or announced error, and an 8px vertical gap. Their maximum width is the 600px prose measure. The white input has minimum 48px height, 12px control corners, 12px vertical and 16px horizontal padding, and a 2px secondary-color border at rest. Focus changes the border to plum; errors change it to danger and display explanatory text. Disabled opacity is 0.5. Input text uses bundled Inter at 16px/26px with the established platform fallback. SearchField inherits this treatment.

Choice groups wrap with 8px gaps. Choices have minimum 48px height, 12px vertical and 16px horizontal padding, a 1px border and control corners. Selected choices pair lavender fill with a plum border. Radio semantics expose checked and disabled states. Web uses roving focus, arrow keys, Home and End, skipping disabled choices.

### Status and recovery

Badges use caption text, 8px corners and 6px vertical/10px horizontal padding. Neutral pairs neutral fill with secondary text; info pairs lavender with plum; success pairs sage with plum; warning pairs gold with plum; danger pairs white with danger text. Labels carry meaning independently of color.

Loading, empty and error groups use 16px gaps and vertical padding. Loading announces busy state and shows static lavender bars, 16px high, capped at 360px, with 85% and 65% widths. Empty states can include a secondary action; error states pair an alert heading with a retry button. SyncNotice displays caller-supplied state only; it does not prove connectivity or successful synchronization.

### Confirmation dialog

Web uses an HTML dialog opened modally, with inert background, explicit Tab/Shift+Tab cycling, Escape cancellation and focus restoration. Width is `min(560px, calc(100vw - 32px))`, maximum height 85dvh, padding 24px and surface corners. The native implementation is a bottom sheet in a transparent modal, with 16px outer padding, maximum width 560px and maximum height 85%; its content scrolls. Both use ivory and the shared backdrop, with 16px content gaps and a wrapping action row with 8px gaps. Cancel precedes confirmation; destructive confirmation uses the danger button. Native focus, gestures and safe areas remain unverified on devices.

### Product and store displays

Product and receipt rows wrap with 16px gaps, 16px vertical padding and a 1px bottom divider. Prices use label typography and tabular numbers. PHP formatting accepts nonnegative safe-integer cents and states when a price is unavailable. Tiles use white, surface corners, 24px padding, 8px gaps and a width range of 220–400px. Optional images are contained in a full-width, 160px-high area; missing imagery is stated explicitly. Shop identity combines a 28px store icon with supplied copy.

Inventory and reservation displays reuse badges with explicit labels. Stock defaults to not verified. These are display primitives, not checkout, reservation, receipt issuance or transaction authority. The component preview uses fictional local fixtures.

## Do's and Don'ts

### Do:

- **Do** preserve Midnight Market's warm, useful, approachable and professional character.
- **Do** use the shared text roles, readable supporting-copy color and 600px body measure.
- **Do** preserve visible keyboard focus, readable labels, text scaling and minimum 48px touch heights.
- **Do** use Saved Stores consistently and describe unavailable features honestly.
- **Do** verify native safe areas, gestures and enlarged text separately from web captures.

### Don't:

- **Don't** hide content while custom fonts load.
- **Don't** communicate status or selection through color alone.
- **Don't** replace the supplied typography, palette or original P/storefront motif with a new visual identity.
- **Don't** treat component previews, supplied status labels or display validation as a live account, verified stock or transaction authority.
