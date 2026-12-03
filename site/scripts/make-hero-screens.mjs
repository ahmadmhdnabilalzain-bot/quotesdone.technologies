// Builds the three hero screen textures: each product's own logo on its own brand ground.
// Usage (from site/):  node scripts/make-hero-screens.mjs
// Input:  src/assets/products/logos/logos.json and the logo files beside it.
// Output: src/assets/hero/<slug>.webp (1440 x 900, the hero panel's 16:10).
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOGOS = join(ROOT, 'src/assets/products/logos');
const OUT = join(ROOT, 'src/assets/hero');
const SIZE = { width: 1440, height: 900 };
// The screens overlap in a cascade, so the logo sits in the upper part, where every screen stays clear.
const LOGO_CENTRE_Y = 0.27;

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
  const left = Math.round((SIZE.width - width) / 2);
  const top = Math.round(SIZE.height * LOGO_CENTRE_Y - logoHeight / 2);
  const out = join(OUT, `${slug}.webp`);
  const info = await sharp({ create: { ...SIZE, channels: 3, background: entry.ground } })
    .composite([{ input: logo, left, top }])
    .webp({ quality: 90 })
    .toFile(out);
  console.log(`[hero-screens] ${slug}: ${out} (${info.size} bytes)`);
}
