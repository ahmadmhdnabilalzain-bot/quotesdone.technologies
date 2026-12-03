// Captures real product screenshots from the PUBLIC pages of the live product sites.
//
// Usage (from site/):  node scripts/capture-product-media.mjs [quotesdone] [sonobolt]
//   With no arguments every product is captured. Output:
//     src/assets/products/<product>/<view>.png   (hero, detail, phone)
//     src/assets/products/captures.json          (provenance: URL, date, viewport, size)
//
// Rules this script enforces (Master Brief 3.6, v3-design.md):
//   - public pages only; no logins, no form submits, no link clicks, no typing;
//   - the only clicks are dismissing an intro splash ("Skip intro") and a cookie notice ("Got it");
//   - app.sonobolt.com is blocked at the network layer and must never be navigated to;
//   - every navigation must end on an allowlisted host, or the capture fails;
//   - motion is disabled at capture time so no frame is captured mid-transition.
import { chromium } from '@playwright/test';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const OUT_ROOT = resolve(SCRIPT_DIR, '../src/assets/products');

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
/** Blank or still-loading frames compress far below this; a real capture is far above it. */
const MIN_PNG_BYTES = 40 * 1024;

/** Hosts a capture may end on. Anything else fails the run. */
const ALLOWED_HOSTS = new Set(['quotesdone.com', 'sonobolt.com']);
/** Never loaded, in any form. */
const BLOCKED_HOSTS = new Set(['app.sonobolt.com']);

/**
 * Each target lists the public URL and the dismissals to try. `detail` is either a page to load
 * for the detail view, or an on-page locator (text) to scroll to on the home page.
 */
export const TARGETS = {
  quotesdone: {
    home: 'https://quotesdone.com/',
    dismiss: ['Got it'],
    detail: { scrollTo: '#how', offsetPx: 220 },
  },
  sonobolt: {
    home: 'https://sonobolt.com/',
    dismiss: ['Skip intro'],
    // The home page's "How it works" block is display:none on desktop, so the detail view is the
    // public Pricing page, which lists what one mix includes.
    detail: { url: 'https://sonobolt.com/pricing/', scrollToText: "What's included", offsetPx: 120 },
  },
};

const log = (msg) => console.log(`[capture] ${msg}`);

function assertAllowedUrl(url) {
  const { hostname, protocol } = new URL(url);
  if (protocol !== 'https:') throw new Error(`refusing non-https URL ${url}`);
  if (BLOCKED_HOSTS.has(hostname)) throw new Error(`blocked host ${hostname}`);
  const allowed = [...ALLOWED_HOSTS].some((h) => hostname === h || hostname.endsWith(`.${h}`));
  if (!allowed) throw new Error(`host ${hostname} is not on the capture allowlist`);
}

/** Opens a context with the network guard installed. Every request to a blocked host is aborted. */
async function newGuardedContext(browser, viewport, extra = {}) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
    locale: 'en-GB',
    ...extra,
  });
  await context.route('**/*', (route) => {
    const host = new URL(route.request().url()).hostname;
    if (BLOCKED_HOSTS.has(host)) return route.abort('blockedbyclient');
    return route.continue();
  });
  return context;
}

async function openPage(context, url) {
  assertAllowedUrl(url);
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForLoadState('load', { timeout: 30_000 }).catch(() => log(`load event timed out at ${url}; continuing`));
  assertAllowedUrl(page.url());
  return page;
}

/** Clicks only the named dismissal controls, if they are showing. Nothing else is clicked. */
async function dismissOverlays(page, labels) {
  for (const label of labels) {
    const control = page.getByRole('button', { name: label, exact: true }).first();
    if (await control.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await control.click();
      log(`dismissed "${label}"`);
      await page.waitForTimeout(600);
    }
  }
}

/** Waits for fonts, images and layout to settle, then a short fixed pause for entrance effects. */
async function settle(page, extraMs = 1500) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
  });
  await page.waitForTimeout(extraMs);
}

async function shoot(page, file) {
  await page.screenshot({ path: file, type: 'png', animations: 'disabled', caret: 'hide' });
  const { size } = await stat(file);
  if (size < MIN_PNG_BYTES) throw new Error(`${file} is ${size} bytes: likely blank or still loading`);
  return size;
}

async function scrollForDetail(page, detail) {
  const anchor = detail.scrollTo
    ? page.locator(detail.scrollTo).first()
    : page.getByText(detail.scrollToText, { exact: false }).first();
  await anchor.waitFor({ state: 'attached' });
  // Put the anchor exactly `offsetPx` below the top, so the sticky header never covers its heading.
  await anchor.evaluate((el, offset) => {
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo(0, Math.max(0, top));
  }, detail.offsetPx);
  await page.waitForTimeout(300);
}

async function captureProduct(browser, product, target) {
  const dir = join(OUT_ROOT, product);
  await mkdir(dir, { recursive: true });
  const captured = [];

  const desktop = await newGuardedContext(browser, DESKTOP, { deviceScaleFactor: 2 });
  try {
    const home = await openPage(desktop, target.home);
    await dismissOverlays(home, target.dismiss);
    await settle(home);
    captured.push({ view: 'hero', url: target.home, viewport: DESKTOP, dpr: 2, file: join(dir, 'hero.png') });
    await shoot(home, join(dir, 'hero.png'));

    const detailUrl = target.detail.url ?? target.home;
    const detailPage = detailUrl === target.home ? home : await openPage(desktop, detailUrl);
    if (detailPage !== home) {
      await dismissOverlays(detailPage, target.dismiss);
    }
    await scrollForDetail(detailPage, target.detail);
    await settle(detailPage, 1200);
    captured.push({ view: 'detail', url: detailUrl, viewport: DESKTOP, dpr: 2, file: join(dir, 'detail.png'), anchor: target.detail.scrollTo ?? target.detail.scrollToText });
    await shoot(detailPage, join(dir, 'detail.png'));
  } finally {
    await desktop.close();
  }

  const phone = await newGuardedContext(browser, PHONE, { deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  try {
    const home = await openPage(phone, target.home);
    await dismissOverlays(home, target.dismiss);
    await settle(home);
    captured.push({ view: 'phone', url: target.home, viewport: PHONE, dpr: 3, file: join(dir, 'phone.png') });
    await shoot(home, join(dir, 'phone.png'));
  } finally {
    await phone.close();
  }

  return captured;
}

async function main() {
  const requested = process.argv.slice(2);
  const products = requested.length ? requested : Object.keys(TARGETS);
  for (const p of products) if (!TARGETS[p]) throw new Error(`unknown product "${p}" (known: ${Object.keys(TARGETS).join(', ')})`);

  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const date = new Date().toISOString().slice(0, 10);
  const index = await readJsonIfExists(join(OUT_ROOT, 'captures.json'));
  const records = (index?.captures ?? []).filter((r) => !products.includes(r.product));
  try {
    for (const product of products) {
      log(`capturing ${product}`);
      const shots = await captureProduct(browser, product, TARGETS[product]);
      for (const shot of shots) {
        const { size } = await stat(shot.file);
        records.push({
          product,
          view: shot.view,
          file: shot.file.slice(OUT_ROOT.length + 1),
          sourceUrl: shot.url,
          capturedOn: date,
          viewport: `${shot.viewport.width}x${shot.viewport.height}`,
          deviceScaleFactor: shot.dpr,
          anchor: shot.anchor ?? null,
          bytes: size,
        });
        log(`  ${product}/${shot.view} ${shot.viewport.width}x${shot.viewport.height} @${shot.dpr}x (${(size / 1024).toFixed(0)} KB)`);
      }
    }
  } finally {
    await browser.close();
  }
  records.sort((a, b) => (a.product === b.product ? a.view.localeCompare(b.view) : a.product.localeCompare(b.product)));
  await writeFile(join(OUT_ROOT, 'captures.json'), `${JSON.stringify({ captures: records }, null, 2)}\n`);
  log(`wrote ${records.length} records to captures.json`);
}

async function readJsonIfExists(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(`[capture] FAILED: ${error.message}`);
    process.exit(1);
  });
}
