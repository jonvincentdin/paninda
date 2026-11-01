/* global __dirname */
const fs = require('node:fs');
const path = require('node:path');
const { Buffer } = require('node:buffer');
const { crc32 } = require('node:zlib');
const { Resvg } = require('@resvg/resvg-js');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(
  path.join(root, 'assets/branding/paninda-mark.svg'),
  'utf8',
);
const output = path.join(root, 'assets/branding');
const assets = [
  ['icon.png', 1024, '#FFFFFF'],
  ['adaptive-foreground.png', 1024, undefined],
  ['splash-mark.png', 1024, undefined],
  ['mark.png', 256, undefined],
  ['favicon.png', 64, '#FFFFFF'],
];
const provenance = Buffer.from(
  'impeccable:prompt\0Original Paninda geometric P and storefront awning; rasterized from assets/branding/paninda-mark.svg with scripts/generate-brand-assets.cjs using resvg 2.6.2. Recolored for the user-approved clean bright marketplace direction; no external image or generative model.',
);
const metadata = Buffer.alloc(provenance.length + 12);
metadata.writeUInt32BE(provenance.length, 0);
metadata.write('tEXt', 4, 'ascii');
provenance.copy(metadata, 8);
metadata.writeUInt32BE(crc32(metadata.subarray(4, -4)), metadata.length - 4);
for (const [name, width, background] of assets) {
  const image = new Resvg(source, {
    fitTo: { mode: 'width', value: width },
    background,
  });
  const png = image.render().asPng();
  // Insert provenance before PNG's final IEND chunk, preserving deterministic pixels.
  fs.writeFileSync(
    path.join(output, name),
    Buffer.concat([png.subarray(0, -12), metadata, png.subarray(-12)]),
  );
  console.log(`Generated ${name} (${width} × ${width})`);
}
