// Builds the three hero logo textures: each product's own logo on a transparent ground, so the
// scene shows the logo alone, with no screen or box around it (ledger #76).
// Usage (from site/):  npm run hero:screens
// Input:  src/assets/products/logos/logos.json and the logo files beside it.
// Output: src/assets/hero/<slug>.webp (1440 x 900, the scene's 16:10 logo plane). The logo sits on
//         the left edge, centred vertically: that is where its bundle of streams ends.
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOGOS = join(ROOT, 'src/assets/products/logos');
const OUT = join(ROOT, 'src/assets/hero');
const SIZE = { width: 1440, height: 900 };
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
// A small gap between the end of the streams and the logo (LOGO_LEFT_GAP in src/hero/layout.ts).
const LEFT_GAP = 0.03;

const settings = JSON.parse(await readFile(join(LOGOS, 'logos.json'), 'utf8'));
for (const [slug, entry] of Object.entries(settings)) {
  if (slug.startsWith('_')) continue;
  const width = Math.round(SIZE.width * entry.fit);
  const file = join(LOGOS, entry.file);
  // Rasterise an SVG at about twice the output width (72 is the size its viewBox gives), then resize.
  const natural = (await sharp(file).metadata()).width ?? width;
  const density = Math.min(1200, Math.max(72, Math.round((72 * width * 2) / natural)));
  const logo = await sharp(file, { density }).resize({ width }).png().toBuffer();
  const logoHeight = (await sharp(logo).metadata()).height ?? 0;
  const left = Math.round(SIZE.width * LEFT_GAP);
  const top = Math.round((SIZE.height - logoHeight) / 2);
  const out = join(OUT, `${slug}.webp`);
  const info = await sharp({ create: { ...SIZE, channels: 4, background: TRANSPARENT } })
    .composite([{ input: logo, left, top }])
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(out);
  console.log(`[hero-screens] ${slug}: ${out} (${info.size} bytes)`);
}
