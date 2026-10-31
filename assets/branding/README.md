# Initial Paninda assets

The original `paninda-mark.svg` combines a P with a striped neighborhood-store awning. It was authored for Paninda during M1 using the user-specified Midnight Plum, Tangerine and Harvest Gold palette. It contains geometry only; no stock image, generated photograph or external trademark is used.

Run `npm run assets:generate` to regenerate the PNG exports with the pinned `@resvg/resvg-js` renderer. `icon.png` is opaque 1024×1024 Market Ivory for the application icon. `adaptive-foreground.png` is transparent 1024×1024 with the mark inside Android's central safe area. `splash-mark.png` is transparent 1024×1024, `mark.png` is 256×256 for the shared header, and `favicon.png` is 64×64.

These are initial M1 assets, not M2's completed branding library. Native mask and launch rendering still require a signed preview build on real devices.

Fonts are bundled from the pinned `@expo-google-fonts/manrope` and `@expo-google-fonts/inter` packages. Their SIL Open Font License files ship in those packages; the application loads only Manrope 600/700 and Inter 400/600. No remote font request is needed at runtime.
