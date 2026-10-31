# Midnight Market design direction

## Source and current scope

The user-supplied master specification is the visual source of truth. M1 establishes the app shell, initial tokens, Manrope/Inter loading and an original geometric P/storefront mark. M2 extends it with reusable controls, product presentation and accessible feedback/confirmation states. [DESIGN.md](../DESIGN.md) records the implemented system; [components](components.md) documents APIs and preview boundaries.

## Required palette

| Token         | Hex       | Intended use                               |
| ------------- | --------- | ------------------------------------------ |
| Midnight Plum | `#211B2B` | Brand foundation and strong surfaces       |
| Tangerine     | `#FF8748` | Primary actions and limited accents        |
| Market Ivory  | `#FFF7EC` | Warm background                            |
| Harvest Gold  | `#F2C078` | Highlights                                 |
| Sage          | `#B9C9A8` | Supporting accents                         |
| Lavender Mist | `#E9E2EB` | Secondary surfaces                         |
| White         | `#FFFFFF` | Clean surfaces                             |
| Soft Neutral  | `#F5F5F0` | Neutral background                         |
| Ink           | `#28232D` | Primary text                               |
| Muted Text    | `#746C77` | Secondary text, subject to contrast checks |
| Border        | `#E7E0D9` | Dividers                                   |
| Danger        | `#B42318` | Errors and destructive actions             |
| Success       | `#386641` | Positive state                             |
| Warning       | `#925B12` | Warnings                                   |

Headings use bundled Manrope 600/700; body and controls use bundled Inter 400/600. System fallbacks remain readable during loading or font failure. The additional secondary text token `#625967` maintains contrast on tinted surfaces; the brief's muted token remains available but is not used indiscriminately. Initial raster assets derive from `assets/branding/paninda-mark.svg`; see asset provenance in `assets/branding/README.md`.

## Component principles

Keep store identity, product names, prices, quantities and the current shop easy to scan. Prefer compact rows and sections over repetitive cards. Use “Saved Stores.” All actions must represent implemented behavior; no fake purchase or payment confirmation controls.

Use shared tokens for spacing, typography, radii, elevation, breakpoints, touch targets and states once components are built. Check color contrast on the actual foreground/background pairs. Preserve text scaling, safe areas and keyboard focus. Do not use color alone for status. Tables should retain readable text and scroll horizontally where necessary rather than shrinking content.

## App shell check

Home presents an explicit preview notice and real navigation destinations, with no fabricated stores, products or metrics. The content column is capped at 1100px with 24px gutters, 16px body text and 48px minimum action targets. Phone tabs have room for wrapped labels. Selected state uses tint and accessibility selection, and browser keyboard focus has a visible outline. Both project-local frontend skills apply from M1 onward; see [the design brief](m1-design-brief.md) and [verification](m1-verification.md).
