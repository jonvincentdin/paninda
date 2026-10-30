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

This records the implemented M1 foundations in `src/theme/tokens.ts`, `src/theme/fonts.tsx`, `src/components/ui.tsx`, `app/+html.tsx` and `app/(main)/_layout.tsx`. It is an initial system, not the broader M2 component library. Product commitments live in `PRODUCT.md`; the current surface direction lives in `docs/m1-design-brief.md`. Web review does not establish native-device behavior.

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

- **Lavender Mist** (`lavender`): preview notice surfaces and selected navigation backgrounds.

### Neutral

- **Market Ivory** (`ivory`): page, navigation and browser canvas.
- **White** (`white`): panels and secondary actions.
- **Ink** (`ink`): ordinary text.
- **Secondary text** (`secondary`): readable supporting copy and inactive navigation.
- **Muted** (`muted`): web scrollbar thumb; do not substitute it for the darker supporting-copy color on tinted surfaces.
- **Border** (`border`): quiet row dividers, secondary-action strokes and navigation edges.
- **Danger** (`danger`): invalid configuration text in Settings, accompanied by a written status.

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

The implemented primitives use no shadows. White and lavender surfaces against ivory, thin borders, selected backgrounds and spacing establish grouping. Press feedback reduces opacity to 0.72. Navigation has no decorative transition animation; do not infer a motion system from these immediate state changes.

**The Flat Surface Rule.** Preserve the scaffold's tonal grouping and borders when extending these primitives; do not add elevation to make an unchanged hierarchy appear stronger.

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

Inputs, dialogs, commerce cards, loaders and full semantic state families are not implemented shared primitives in M1; their design remains later work.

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
- **Don't** treat the M1 primitives as a completed M2 component library or a preview as a live account.
