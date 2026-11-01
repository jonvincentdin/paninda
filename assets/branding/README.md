# Paninda branding assets

The original `paninda-mark.svg` combines a P with a striped neighborhood-store awning. It was authored for Paninda during M1. The user-approved clean bright marketplace redesign preserves its geometry and recolors it with charcoal (#202723), green (#246647) and white (#FFFFFF). It contains geometry only; no stock image, generated photograph or external trademark is used.

Run `npm run assets:generate` to regenerate the PNG exports with the pinned `@resvg/resvg-js` renderer. `icon.png` is opaque 1024×1024 white for the application icon. `adaptive-foreground.png` is transparent 1024×1024 with the mark inside Android's central safe area. `splash-mark.png` is transparent 1024×1024, `mark.png` is 256×256 for the shared header, and `favicon.png` is 64×64.

These exports retain the original M1 geometry. The generation script embeds an impeccable:prompt PNG text chunk recording the source and deterministic renderer. Native mask and launch rendering still require a signed preview build on real devices.

M2 adds `paninda-mark-mono.svg`, derived from the exact P and awning outlines in the color source for single-color contexts. Keep the mark's proportions and counter open; do not stretch it, add shadows or place it on a background with insufficient contrast. Use the color mark on white and the charcoal monochrome mark on a light background. The app header uses a 40px canvas; keep a standalone mark at least 24px and leave clear space around its visible outline. Native mask and launch acceptance remains pending; no store submission approval is implied.

Fonts are bundled from the pinned `@expo-google-fonts/manrope` and `@expo-google-fonts/inter` packages. Their SIL Open Font License files ship in those packages; the application loads only Manrope 600/700 and Inter 400/600. No remote font request is needed at runtime.
