# Midnight Market design direction

## Source and current scope

The user-supplied master specification is the visual source of truth. M0 has one plain verification screen using a small subset of its colors and platform fallback typography. It is not the finished design system or app landing experience. M1 establishes navigation and font loading; M2 builds reusable tokens, original assets and polished components.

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

Headings use Manrope; body and controls use Inter when font loading is implemented. Preserve readable fallbacks during loading. The original mark should use a P/storefront motif; no logo or store icon is falsely presented as final in M0.

## Component principles

Keep store identity, product names, prices, quantities and the current shop easy to scan. Prefer compact rows and sections over repetitive cards. Use “Saved Stores.” All actions must represent implemented behavior; no fake purchase or payment confirmation controls.

Use shared tokens for spacing, typography, radii, elevation, breakpoints, touch targets and states once components are built. Check color contrast on the actual foreground/background pairs. Preserve text scaling, safe areas and keyboard focus. Do not use color alone for status. Tables should retain readable text and scroll horizontally where necessary rather than shrinking content.

## Baseline screen check

The M0 screen answers “What is available in this build?” with an explicit foundation notice. It shows no fabricated customers, products or metrics. Its only action is the real private setup guide. It uses a single column capped at 640px with equal 24px outer gutters, body text at 16px and a 48px-or-larger link target. Inspect it at desktop, tablet and phone widths; record results in M0 verification. System fonts and absence of a final mark are intentional milestone limitations.
