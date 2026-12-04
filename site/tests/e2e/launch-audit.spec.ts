/**
 * Launch audit (ledger #182, #186): reflow at 320 px with the root font doubled, touch targets at
 * 44 px, the 3D scene kept off phones, icons and the web manifest, the accessibility statement, and
 * title and description lengths on every indexable page.
 */
import { expect, test, type Browser } from '@playwright/test';
import { ROUTES, watchErrors } from './support';

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1';
/** Every route that can be indexed: the 404 is noindex and has its own rules. */
const INDEXABLE_ROUTES = ROUTES;
const TARGET_MIN_PX = 44;

function pngSize(bytes: Buffer): { width: number; height: number } {
  // PNG IHDR: width and height are big-endian 32-bit integers at offsets 16 and 20.
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

async function phoneContext(browser: Browser, width: number) {
  return browser.newContext({
    viewport: { width, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
    userAgent: IPHONE_UA,
  });
}

test.describe('reflow at 320 px with the root font size doubled', () => {
  test('no route scrolls sideways', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const failures: string[] = [];
    for (const route of ROUTES) {
      await page.goto(route);
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) failures.push(`${route}: ${overflow}px sideways`);
    }
    expect(failures).toEqual([]);
  });
});

test.describe('touch targets at 375 px', () => {
  test('every visible interactive element is at least 44 by 44 px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const failures: string[] = [];
    for (const route of ROUTES) {
      await page.goto(route);
      const small = await page.$$eval(
        'a[href], button, input, select, textarea, summary',
        (elements, min) =>
          elements
            // The skip link only appears on keyboard focus; it is not a touch target.
            .filter((el) => !el.classList.contains('skip-link'))
            // The spam trap is off screen and out of the tab order; nobody taps it.
            .filter((el) => !(el instanceof HTMLInputElement && el.tabIndex === -1 && el.name === 'website'))
            .map((el) => {
              // A tick box is tapped through its label, so the label is the target that is measured.
              const box = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.labels?.[0] : null;
              const rect = (box ?? el).getBoundingClientRect();
              const style = getComputedStyle(el);
              const visible = rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
              return {
                label: (el.textContent ?? el.getAttribute('aria-label') ?? '').trim().slice(0, 40),
                tag: el.tagName.toLowerCase(),
                width: Math.round(rect.width),
                height: Math.round(rect.height),
                visible,
              };
            })
            .filter((t) => t.visible && (t.width < min || t.height < min)),
        TARGET_MIN_PX,
      );
      for (const t of small) failures.push(`${route}: <${t.tag}> "${t.label}" ${t.width}x${t.height}`);
    }
    expect(failures).toEqual([]);
  });
});

test.describe('phone weight', () => {
  test('a phone does not download the 3D scene, a desktop does (control)', async ({ browser }) => {
    const sceneRequests = async (width: number, desktop: boolean): Promise<{ live: boolean; scene: string[] }> => {
      const context = desktop
        ? await browser.newContext({ viewport: { width, height: 900 } })
        : await phoneContext(browser, width);
      const page = await context.newPage();
      const scripts: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/_astro/') && request.url().endsWith('.js')) scripts.push(request.url());
      });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      const live = await page.evaluate(() => document.documentElement.classList.contains('hero-live'));
      await context.close();
      return { live, scene: scripts.filter((url) => /\/scene\.[\w-]+\.js$/.test(url)) };
    };

    const phone = await sceneRequests(390, false);
    expect(phone.live, 'hero-live class on a 390 px phone').toBe(false);
    expect(phone.scene, '3D scene chunk requested on a 390 px phone').toEqual([]);

    const narrowPhone = await sceneRequests(760, false);
    expect(narrowPhone.scene, '3D scene chunk requested at 760 px').toEqual([]);

    const desktop = await sceneRequests(1440, true);
    expect(desktop.live, 'hero-live class on desktop').toBe(true);
    expect(desktop.scene.length, 'desktop loads the scene chunk').toBe(1);
  });
});

test('apple touch icon and web manifest are served and linked from every page', async ({ page, request }) => {
  await page.goto('/');
  expect(await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')).toBe('/apple-touch-icon.png');
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(manifestHref).toBe('/site.webmanifest');

  const icon = await request.get('/apple-touch-icon.png');
  expect(icon.status()).toBe(200);
  expect(icon.headers()['content-type']).toContain('image/png');
  expect(pngSize(await icon.body())).toEqual({ width: 180, height: 180 });

  const manifest = await request.get('/site.webmanifest');
  expect(manifest.status()).toBe(200);
  const body = (await manifest.json()) as { name: string; icons: Array<{ src: string; sizes: string }> };
  expect(body.name).toBe('QuotesDone Technologies');
  expect(body.icons.map((i) => i.sizes).sort()).toEqual(['192x192', '512x512']);
  for (const icon of body.icons) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    const [w, h] = icon.sizes.split('x').map(Number);
    expect(pngSize(await response.body())).toEqual({ width: w, height: h });
  }
});

test('the accessibility statement is linked from the footer and answers how to report a barrier', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.locator('footer').getByRole('link', { name: 'Accessibility', exact: true }).click();
  await expect(page).toHaveURL(/\/accessibility\/?$/);
  await expect(page.locator('h1')).toHaveCount(1);
  const text = (await page.locator('main').innerText()).toLowerCase();
  expect(text).toContain('wcag 2.2 aa');
  expect(text).toContain('reduced motion');
  expect(text).toContain('contact form');
  expect(text).not.toMatch(/fully accessible|fully compliant|certified/);
  // Chromium reports a skipped page-to-page transition (CSS `@view-transition`, no script of ours) as an
  // uncaught rejection when a click lands mid-transition; it changes nothing the visitor sees.
  expect(errors.filter((e) => !e.includes('Transition was aborted because of invalid state'))).toEqual([]);
});

test('every indexable page has a title of 50 to 60 characters and a description of 120 to 160', async ({ page }) => {
  const failures: string[] = [];
  for (const route of INDEXABLE_ROUTES) {
    await page.goto(route);
    const head = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    }));
    if (head.title.length < 50 || head.title.length > 60) failures.push(`${route} title ${head.title.length}`);
    if (head.description.length < 120 || head.description.length > 160) {
      failures.push(`${route} description ${head.description.length}`);
    }
  }
  expect(failures).toEqual([]);
});
