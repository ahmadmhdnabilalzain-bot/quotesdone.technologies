/** Every route: status, one h1, no console errors, SEO tags, links, and no horizontal scroll. */
import { expect, test } from '@playwright/test';
import { SITE_ORIGIN } from '../../src/lib/site.ts';
import { ROUTES, WIDTHS, watchErrors } from './support';

for (const route of ROUTES) {
  test(`${route} returns 200, has exactly one h1 and no console errors`, async ({ page }) => {
    const errors = watchErrors(page);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).not.toBeEmpty();
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test(`${route} has no horizontal scroll from 320 to 1920 px`, async ({ page }) => {
    await page.goto(route);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('every route has its own title, description, canonical and Open Graph tags', async ({ page }) => {
  const titles: string[] = [];
  for (const route of ROUTES) {
    await page.goto(route);
    const head = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? '',
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '',
      twitterCard: document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') ?? '',
    }));
    expect(head.title, route).not.toBe('');
    expect(head.description.length, route).toBeGreaterThanOrEqual(120);
    expect(head.description.length, route).toBeLessThanOrEqual(160);
    expect(head.canonical, route).toMatch(/^https:\/\//);
    expect(head.ogTitle, route).toBe(head.title);
    expect(head.ogImage, route).toMatch(/\/og\.png$/);
    expect(head.twitterCard, route).toBe('summary_large_image');
    titles.push(head.title);
  }
  expect(new Set(titles).size, 'titles are unique').toBe(titles.length);
});

test('the social image is served as a 1200 x 630 PNG', async ({ request }) => {
  const response = await request.get('/og.png');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/png');
  const bytes = await response.body();
  // PNG IHDR: width and height are big-endian 32-bit integers at offsets 16 and 20.
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});

test('every internal link on every route resolves', async ({ page, request }) => {
  const targets = new Set<string>();
  for (const route of ROUTES) {
    await page.goto(route);
    const hrefs = await page.$$eval('a[href]', (links) => links.map((link) => link.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      if (href.startsWith('/') && !href.startsWith('//')) targets.add(href.split('#')[0] ?? '');
    }
  }
  expect(targets.size).toBeGreaterThan(5);
  for (const target of targets) {
    const response = await request.get(target === '' ? '/' : target);
    expect(response.status(), target).toBeLessThan(400);
  }
});

test('every external link is https and opens with noopener', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route);
    const external = await page.$$eval('a[href^="http"]', (links) =>
      links.map((link) => ({ href: link.getAttribute('href') ?? '', rel: link.getAttribute('rel') ?? '' })),
    );
    for (const link of external) {
      expect(link.href, `${route}: ${link.href}`).toMatch(/^https:\/\//);
      expect(link.rel, `${route}: ${link.href}`).toContain('noopener');
    }
  }
});

test('Sonobolt is shown as launching soon, never as a live product', async ({ page }) => {
  await page.goto('/products/sonobolt');
  await expect(page.getByText('Launching soon').first()).toBeVisible();
  await expect(page.getByText('Live product')).toHaveCount(0);
  await expect(page.getByText('ordering is not open yet', { exact: false })).toBeVisible();
});

test('the sitemap lists every public route', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const route of ROUTES) {
    const path = route === '/' ? '' : route;
    expect(xml, route).toContain(`${SITE_ORIGIN}${path}`);
  }
});
