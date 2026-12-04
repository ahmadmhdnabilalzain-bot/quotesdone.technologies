// Builds the touch icon, the manifest icons and the web manifest from the company mark (public/favicon.svg).
// The mark is drawn in carbon on the browser tab, so it is recoloured to alloy (the site's text colour)
// here to show on the carbon ground. Usage (from site/): npm run icons.
// Output: public/apple-touch-icon.png (180), public/icon-192.png, public/icon-512.png, public/site.webmanifest.
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const CARBON = '#0E1013';
const ALLOY = '#ECEAE4';
/** The mark fills this share of the square; the rest is the carbon ground, a safe margin for rounded masks. */
const MARK_SHARE = 0.8;
const ICONS = [
  { file: 'apple-touch-icon.png', size: 180 },
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
];

const svg = (await readFile(join(PUBLIC, 'favicon.svg'), 'utf8')).replaceAll(CARBON, ALLOY);
if (!svg.includes(ALLOY)) throw new Error('[make-icons] favicon.svg has no carbon fill to recolour');

for (const { file, size } of ICONS) {
  const markSize = Math.round(size * MARK_SHARE);
  const mark = await sharp(Buffer.from(svg), { density: 300 }).resize({ width: markSize, height: markSize }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: CARBON } })
    .composite([{ input: mark, gravity: 'centre' }])
    .png()
    .toFile(join(PUBLIC, file));
  console.log(`[make-icons] ${file} (${size} px)`);
}

const manifest = {
  name: 'QuotesDone Technologies',
  short_name: 'QuotesDone',
  description: 'Independent software products. Smarter ways to work.',
  start_url: '/',
  display: 'browser',
  background_color: CARBON,
  theme_color: CARBON,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};
await writeFile(join(PUBLIC, 'site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log('[make-icons] site.webmanifest');
