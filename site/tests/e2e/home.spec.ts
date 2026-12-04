/** Homepage: section order, the hero CTA, the header and mobile menu, the contact form, and the no-JS and reduced-motion states. */
import { expect, test, type Page } from '@playwright/test';
import { watchErrors } from './support';
import { SOCIAL_LINKS } from '../../src/lib/social.ts';

const HOME_SECTIONS = [
  'Different problems. One way of thinking.',
  'Better software starts with a better question.',
  'Understand the work. Design the system. Make it better.',
  'The right technology for the work that needs doing.',
  'Technology should make work feel lighter.',
  'Have a process that could work better?',
];

test('home has the seven sections in order (products straight after the hero), the first one headed by the h1', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  const sections = await page.$$eval('main > section', (list) =>
    list.map((section) => (section.querySelector('h1, h2')?.textContent ?? '').trim()),
  );
  expect(sections).toHaveLength(7);
  expect(sections[0]).toBe('We build software that moves work forward.');
  expect(sections.slice(1)).toEqual(HOME_SECTIONS);
  expect(errors).toEqual([]);
});

test('the hero CTA lands on the portfolio', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore our products' }).click();
  await expect(page).toHaveURL(/#portfolio$/);
  await expect(page.locator('#portfolio')).toBeInViewport();
});

test('every header nav link goes to its page', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Primary' });
  const toggle = page.locator('.site-header__menu'); // its label changes to Close while open
  const links: Array<[string, RegExp]> = [
    ['Products', /\/products\/?$/],
    ['Our approach', /\/approach\/?$/],
    ['Company', /\/company\/?$/],
    ['Contact', /\/contact\/?$/],
  ];
  for (const [label, url] of links) {
    await page.goto('/');
    if (await toggle.isVisible()) await toggle.click();
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator('h1')).toHaveCount(1);
  }
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens, keeps focus inside, closes on Escape and returns focus to the trigger', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('.site-header__menu'); // its label changes to Close while open
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#site-nav').getByRole('link', { name: 'Products', exact: true })).toBeFocused();

    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('.site-header')));
      expect(inside, `focus after Tab ${i + 1}`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });
});

test.describe('contact form', () => {
  test('an empty submit shows the field errors', async ({ page }) => {
    await page.goto('/contact');
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#cf-name-error')).toBeVisible();
    await expect(page.locator('#cf-name-error .field__message')).not.toBeEmpty();
    await expect(page.locator('#cf-email-error')).toBeVisible();
    await expect(page.locator('#cf-summary')).not.toBeEmpty();
  });

  async function fillValidForm(page: Page): Promise<void> {
    await page.goto('/contact');
    await page.fill('#cf-name', 'Test visitor');
    await page.fill('#cf-email', 'visitor@example.com');
    await page.selectOption('#cf-topic', 'product-enquiry');
    await page.fill('#cf-message', 'This is an automated test message.');
    await page.check('#cf-privacy');
  }

  test('a valid submit posts to the endpoint and reports that the message was sent', async ({ page }) => {
    let posted = false;
    await page.route('**/api/contact', (route) => {
      posted = route.request().method() === 'POST';
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    });
    await fillValidForm(page);
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#cf-status')).toHaveText('Message sent. We will reply by e-mail.');
    expect(posted).toBe(true);
  });

  test('a rate-limited submit says to wait a minute', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 429, contentType: 'application/json', body: '{"ok":false}' }));
    await fillValidForm(page);
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#cf-summary')).toContainText('Please wait a minute and try again.');
  });

  test('a failed submit says it could not be sent', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 502, contentType: 'application/json', body: '{"ok":false}' }));
    await fillValidForm(page);
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#cf-summary')).toHaveText('Could not send. Please try again.');
  });

  test('a gateway timeout says the message may have been sent and asks the visitor to wait', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 504, contentType: 'application/json', body: '{"ok":false}' }));
    await fillValidForm(page);
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page.locator('#cf-summary')).toContainText('Your message may have been sent');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every h2 on the home page is visible', async ({ page }) => {
    await page.goto('/');
    const headings = page.locator('h2');
    const count = await headings.count();
    expect(count).toBeGreaterThan(5);
    for (let i = 0; i < count; i++) await expect(headings.nth(i)).toBeVisible();
  });

  test('a form post without JavaScript lands on the sent result page', async ({ page }) => {
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 303, headers: { Location: '/contact/sent/' }, body: '' }),
    );
    await page.goto('/contact');
    await page.fill('#cf-name', 'Test visitor');
    await page.fill('#cf-email', 'visitor@example.com');
    await page.selectOption('#cf-topic', 'product-enquiry');
    await page.fill('#cf-message', 'This is an automated test message.');
    await page.check('#cf-privacy');
    await page.locator('#contact-form button[type="submit"]').click();
    await expect(page).toHaveURL(/\/contact\/sent\/?$/);
    await expect(page.locator('h1')).toHaveText('Message sent');
  });

  test('the result pages are noindex', async ({ page }) => {
    for (const result of ['sent', 'not-sent', 'check-form', 'maybe-sent']) {
      await page.goto(`/contact/${result}/`);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    }
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the hero canvas is not started and the poster is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-hero]')).toHaveAttribute('data-paths', 'resolved');
    await expect(page.locator('[data-hero] canvas')).toHaveCount(0);
    const poster = page.locator('.hero__poster:visible');
    await expect(poster).toHaveCount(1);
    await expect(poster).toBeVisible();
    expect(await poster.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  });
});

test('the footer shows the five social links, each opening in a new tab with a safe rel and a 44 px target', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await page.goto('/');
  const footer = page.locator('footer');
  const social = footer.getByRole('navigation', { name: 'Social accounts' }).getByRole('link');
  await expect(social).toHaveCount(SOCIAL_LINKS.length);
  for (const link of SOCIAL_LINKS) {
    const anchor = footer.getByRole('link', { name: `QuotesDone Technologies on ${link.name}`, exact: true });
    await expect(anchor, link.name).toHaveAttribute('href', link.url);
    await expect(anchor, link.name).toHaveAttribute('target', '_blank');
    await expect(anchor, link.name).toHaveAttribute('rel', 'noopener noreferrer');
    const box = await anchor.boundingBox();
    expect(box?.width ?? 0, link.name).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0, link.name).toBeGreaterThanOrEqual(44);
  }
  const hosts = SOCIAL_LINKS.map((link) => new URL(link.url).hostname);
  expect(requested.filter((url) => hosts.some((host) => url.includes(host)))).toEqual([]);
});
