# Shared component library

M2 extends the M1 shell without adding authentication or commerce. Open **Settings → Component preview** (`/design-system`) for fictional, local examples. Preview inputs are held in React state and reset on a fresh load; they never call a backend or persist personal data.

## Controls

Import from `src/components/design-system/controls.tsx`.

| Component         | Contract                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`          | `onPress`, children, primary/secondary/danger variant; `disabled` and `busy` prevent activation. Busy state is announced and uses static text.                                       |
| `Field`           | React Native input props plus a persistent `label`, optional `hint`, `error`, and `disabled`. Controlled values belong to the caller. Errors are announced, not inferred from color. |
| `SearchField`     | Field preset with a search label, placeholder and search keyboard action. Filtering belongs to the caller.                                                                           |
| `ChoiceGroup`     | Typed options, controlled `value`, `onChange`, and a group label. Disabled choices cannot activate. Web uses roving focus, arrow keys, Home and End.                                 |
| `QuantityControl` | Controlled safe-integer value, inclusive minimum and maximum. Invalid values and bounds disable both actions; limits disable the relevant action. This does not reserve stock.       |

Controls use minimum 48px targets, flexible text height, explicit focus, press and hover feedback, and bundled Inter with a system fallback. Text scaling is not disabled. Disabled controls are intentionally visually quieter.

## Feedback and overlays

`feedback.tsx` supplies `Badge`, `LoadingState`, `EmptyState`, `ErrorState` and `SyncNotice`. Status colors supplement explicit text. Loading skeletons are static to respect reduced motion. Empty/error actions are caller-supplied; never pass raw server exceptions or secrets into descriptions. `SyncNotice` displays caller-provided state; it does not detect connectivity or prove synchronization.

`ConfirmationDialog` accepts visibility, title, description, confirm label, cancel/confirm callbacks and an optional destructive treatment. Web uses a native HTML dialog with inert background, explicit focus cycling, Escape cancellation and restoration to the triggering control. Native uses a bounded, scrollable modal sheet and `onRequestClose`; device focus, screen-reader behavior, safe areas and system text scaling still require native acceptance. Cancellation must not run the confirm callback. The preview resets only its local sample values.

## Product and store presentation

Import from `commerce.tsx`. These are display primitives, not business operations.

| Component               | Contract                                                                                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ShopIdentity`          | Supplied shop name and optional description, with the common store icon.                                                                                 |
| `Price` / `formatPrice` | Nonnegative integer cents formatted as PHP; invalid/unsafe inputs display “Price unavailable.”                                                           |
| `ProductRow`            | Product name, unit and price in a compact wrapping row.                                                                                                  |
| `ProductTile`           | The same fields plus optional image URI. Missing images are stated explicitly; no fabricated product picture.                                            |
| `InventoryIndicator`    | Nonnegative available quantity or unknown. Defaults to “not verified”; only a caller with trustworthy current evidence may set `verified`.               |
| `ReservationStatus`     | Supplied label and tone. No invented lifecycle or transition authority.                                                                                  |
| `ReceiptLine`           | Name, safe-integer quantity and unit cents. Display total derives from those exact values, rejecting invalid/unsafe totals. It does not issue a receipt. |

Future transaction code must enforce its own integrity, authorization and RLS. A disabled button or display validator is not a security boundary.

## Layout and navigation

The M1 `Page`, `AppText`, `Brand`, `ActionLink`, `Destination` and `Icon` remain shared. Pages retain the 1100px maximum canvas, 24px gutters and 600px prose measure. Main routes retain the 900px side-rail breakpoint; the component preview is a separate stack route with a direct Settings return path. Components wrap rather than shrinking text into narrow columns.

## Verification

`npm run test:ci` checks component behavior. After web export and `npm run preview:web`, run `npm run test:design` for all four viewport widths, input validation, quantity bounds, selector keyboard behavior, modal focus/escape/cancel/reset, search, and loading/error recovery. CI runs both the M1 navigation suite and M2 component suite, retaining `.work/m1-browser` and `.work/m2-browser` screenshots/reports. Native acceptance is recorded separately in the milestone report.
