/**
 * Renders the hero posters from the live scene (settled state, no page chrome) into public/hero/.
 * Run against a dev or preview server:  node scripts/capture-hero-posters.mjs http://localhost:4321
 * Needs sharp (a pinned devDependency) and @playwright/test, the same Playwright the e2e suite uses.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const base = process.argv[2];
if (!base) {
  console.error('capture-hero-posters: pass the site URL, for example http://localhost:4321');
  process.exit(1);
}

const POSTERS = [
  { name: 'wide', width: 1440, height: 900 },
  { name: 'tall', width: 390, height: 780 },
];
const HIDE_CHROME = `
  header, .hero__inner, .hero__scrim, .hero__poster, astro-dev-toolbar { visibility: hidden !important; }
`;

await mkdir('public/hero', { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const poster of POSTERS) {
    const page = await browser.newPage({
      viewport: { width: poster.width, height: poster.height },
      deviceScaleFactor: 2,
    });
    await page.goto(`${base}/?hero=1&t=6`, { waitUntil: 'load' });
    await page.waitForSelector('[data-captured="done"]', { timeout: 30_000 });
    await page.addStyleTag({ content: HIDE_CHROME });
    await page.waitForTimeout(500);
    const png = await page.screenshot({ type: 'png' });
    const sizes = poster.name === 'wide' ? [['wide', null], ['wide-1440', 1440]] : [[poster.name, null]];
    for (const [name, width] of sizes) {
      const out = `public/hero/${name}.webp`;
      const image = width ? sharp(png).resize({ width }) : sharp(png);
      const info = await image.webp({ quality: 82 }).toFile(out);
      console.log(`${out}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
