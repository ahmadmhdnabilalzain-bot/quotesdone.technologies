// Renders public/og.png (1200 x 630), the one social image every page points at.
// Content: the light wordmark (src/assets/logo/wordmark-dark.svg: Alloy on Carbon) centred at 60% width,
// on the Carbon ground. Nothing else. Re-run with `npm run og` after any logo or colour change.
// The Chromium that Playwright ships renders it; the SVG is inlined unchanged except for its size.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1200;
const HEIGHT = 630;
const CARBON = '#0E1013'; // --carbon in src/styles/tokens.css

const raw = readFileSync(join(root, 'src/assets/logo/wordmark-dark.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/g, '')
  .replace(/<title[^>]*>[\s\S]*?<\/title>/g, '')
  .replace(/<desc[^>]*>[\s\S]*?<\/desc>/g, '')
  .replace(/<svg\b([^>]*?)\s(width|height)="[^"]*"/g, '<svg$1')
  .replace(/<svg\b/, '<svg style="display:block;inline-size:100%;block-size:auto"');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; background: ${CARBON}; }
  body { width: ${WIDTH}px; height: ${HEIGHT}px; display: grid; place-items: center; overflow: hidden; }
  .mark { inline-size: 60%; }
</style></head><body><div class="mark" role="img" aria-label="QuotesDone Technologies">${raw}</div></body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT } });
  writeFileSync(join(root, 'public/og.png'), png);
  console.log(`[make-og] wrote public/og.png (${WIDTH}x${HEIGHT}, ${png.length} bytes)`);
} finally {
  await browser.close();
}
