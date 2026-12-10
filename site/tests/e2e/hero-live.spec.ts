/**
 * The home hero's two modes, on the desktop project only (the iPhone project checks the still).
 *
 * Live: a three.js canvas draws, the paths resolve and the headline shows.
 * Still: reduced motion, or a phone-sized screen, gets the poster and no canvas or live class.
 * Capture: ?hero=1&t=6 draws one fixed frame, and that frame must not be blank.
 *
 * Software GL (SwiftShader) makes the live timings slower than a real GPU, so the time limits here
 * are generous; the point is that the states arrive, not how fast.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { watchErrors } from './support';

const DESKTOP_ONLY = 'hero-live runs on the desktop project; the iPhone project covers the still';
const PHONE = { width: 375, height: 812 };
const DESKTOP = { width: 1440, height: 900 };
const SONOBOLT_LOGO = { x: 1070, y: 427 };
/**
 * A blank or single-colour canvas has one value. The rendered scene measured 37,197 distinct RGBA
 * values in headless software GL, so 1,000 separates a real frame from a broken one with margin.
 */
const MIN_DISTINCT_COLOURS = 1_000;
const LIVE_TIMEOUT_MS = 10_000;
const HEADLINE_TIMEOUT_MS = 3_000;
const CLS_WINDOW_MS = 3_000;
const CLS_LIMIT = 0.05;

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', DESKTOP_ONLY);
});

test('live mode: the canvas draws, the paths resolve and the headline shows', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await page.setViewportSize(DESKTOP);
  await page.goto('/');

  await expect(page.locator('html')).toHaveClass(/hero-live/);
  const hero = page.locator('[data-hero]');
  await expect(hero.locator('canvas')).toHaveCount(1);
  await expect(hero).toHaveAttribute('data-webgl', 'on');
  await expect(hero).toHaveAttribute('data-paths', 'resolved', { timeout: LIVE_TIMEOUT_MS });

  // The copy is held hidden until its entrance runs; the CSS fail-safe makes it show within 3 s anyway.
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('h1')).toHaveCSS('opacity', '1', { timeout: HEADLINE_TIMEOUT_MS });
  expect(errors).toEqual([]);
});

test('clicking a product logo in the scene opens that product page', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const hero = page.locator('[data-hero]');
  await expect(hero).toHaveAttribute('data-paths', 'resolved', { timeout: LIVE_TIMEOUT_MS });
  // The middle of the Sonobolt logo at 1440 x 900 (see docs/website/review/hero-v5).
  await page.mouse.move(SONOBOLT_LOGO.x, SONOBOLT_LOGO.y);
  await expect.poll(() => hero.evaluate((node) => (node as HTMLElement).style.cursor)).toBe('pointer');
  await page.mouse.click(SONOBOLT_LOGO.x, SONOBOLT_LOGO.y);
  await expect(page).toHaveURL(/\/products\/sonobolt\/?$/);
});

test('the captured frame is not blank', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize(DESKTOP);
  await page.goto('/?hero=1&t=6');
  const hero = page.locator('[data-hero]');
  await expect(hero).toHaveAttribute('data-captured', 'done', { timeout: 30_000 });

  const colours = await distinctColours(page, hero.locator('canvas'));
  expect(colours, `distinct colours in the captured canvas`).toBeGreaterThan(MIN_DISTINCT_COLOURS);
});

test.describe('reduced motion', () => {
  test.use({ viewport: DESKTOP, reducedMotion: 'reduce' });

  test('shows the poster with no live class and no canvas', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/hero-live/);
    await expect(page.locator('[data-hero] canvas')).toHaveCount(0);
    await expect(page.locator('.hero__poster')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe('phone-sized screen', () => {
  test.use({ viewport: PHONE });

  test('shows the tall poster, which is the image the browser loaded', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/hero-live/);
    await expect(page.locator('[data-hero] canvas')).toHaveCount(0);

    const poster = page.locator('.hero__poster');
    await expect.poll(() => loadedSource(poster), { timeout: 10_000 }).toMatch(/tall\.webp$/);
  });
});

for (const [name, viewport] of [
  ['375x812', PHONE],
  ['1440x900', DESKTOP],
] as const) {
  test(`no layout shift after load at ${name}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    await page.goto('/');
    const shift = await measureLayoutShift(page, CLS_WINDOW_MS);
    expect(shift, `cumulative layout shift at ${name}`).toBeLessThan(CLS_LIMIT);
  });
}

/** The source the image actually loaded (picked from the <picture> sources), once it has loaded. */
async function loadedSource(poster: Locator): Promise<string> {
  return poster.evaluate((node) => {
    const img = node as HTMLImageElement;
    return img.complete && img.naturalWidth > 0 ? img.currentSrc : '';
  });
}

/** Counts exact RGBA values in a PNG screenshot of the canvas, decoded in the page. */
async function distinctColours(page: Page, canvas: Locator): Promise<number> {
  const png = await canvas.screenshot();
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const surface = document.createElement('canvas');
    surface.width = image.naturalWidth;
    surface.height = image.naturalHeight;
    const context = surface.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('2d context unavailable');
    context.drawImage(image, 0, 0);
    const pixels = new Uint32Array(context.getImageData(0, 0, surface.width, surface.height).data.buffer);
    return new Set(pixels).size;
  }, png.toString('base64'));
}

/**
 * Cumulative layout shift from the first layout shift of the navigation, through a window after load.
 * `buffered` picks up shifts that happened before this script ran, so nothing is missed.
 */
async function measureLayoutShift(page: Page, windowMs: number): Promise<number> {
  return page.evaluate(
    (durationMs) =>
      new Promise<number>((resolve) => {
        let total = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as LayoutShiftEntry[]) {
            if (!entry.hadRecentInput) total += entry.value;
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => {
          observer.disconnect();
          resolve(total);
        }, durationMs);
      }),
    windowMs,
  );
}

interface LayoutShiftEntry extends PerformanceEntry {
  readonly value: number;
  readonly hadRecentInput: boolean;
}
