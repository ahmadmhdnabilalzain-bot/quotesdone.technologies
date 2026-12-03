// Evidence capture for the hero. Usage (dev server running):
//   node src/hero/tools/capture.mjs still <variant> <seconds> <out.png> [base]    one deterministic frame of the scene
//   node src/hero/tools/capture.mjs page  <width> <height> <out.png> [seconds] [base] [reduced]   the real home page
// Playwright is pre-installed in the cloud image, so it is required, not added to package.json.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [mode, ...rest] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  if (mode === 'still') {
    const [variant, seconds, out, base = 'http://localhost:4400'] = rest;
    const page = await browser.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 1 });
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(`[console.${m.type()}]`, m.text().slice(0, 400)));
    page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 400)));
    await page.goto(`${base}/debug/v3-hero?variant=${variant}&t=${seconds}&dpr=2${process.env.OPAQUE ? '&bg=1' : ''}`);
    await page.waitForSelector('html[data-ready]', { timeout: 60000 });
    const info = await page.evaluate(() => ({ labels: document.documentElement.dataset.labels, info: document.documentElement.dataset.info }));
    console.log(JSON.stringify(info));
    await page.locator('#stage').screenshot({ path: out, omitBackground: !process.env.OPAQUE });
  } else if (mode === 'page') {
    const [w, h, out, seconds = '', base = 'http://localhost:4400', reduced = ''] = rest;
    const context = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +w < 800 ? 2 : 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await context.newPage();
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(`[console.${m.type()}]`, m.text().slice(0, 400)));
    page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 400)));
    await page.goto(`${base}/?hero-debug=1`, { waitUntil: 'load' });
    if (seconds !== '') {
      await page.waitForFunction(() => window.__qdtHero, null, { timeout: 60000 });
      await page.evaluate((s) => window.__qdtHero.seek(s), +seconds);
      await page.waitForTimeout(400);
    } else {
      await page.waitForTimeout(6000);
    }
    await page.screenshot({ path: out });
  } else {
    console.error('modes: still | page');
    process.exitCode = 2;
  }
} finally {
  await browser.close();
}
