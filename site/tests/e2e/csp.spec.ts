/**
 * Content-Security-Policy: the policy from public/_headers is added to each document response (astro
 * preview does not serve _headers), and the pages must load without a single violation.
 */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const headers = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8');
const CSP_LINE = headers.split('\n').find((row) => row.trim().startsWith('Content-Security-Policy:'));
const CSP = CSP_LINE?.trim().slice('Content-Security-Policy:'.length).trim() ?? '';

const PAGES = ['/', '/contact/', '/products/', '/company/'];

async function enforcePolicy(page: Page): Promise<void> {
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const merged = { ...response.headers(), 'content-security-policy': CSP };
    return route.fulfill({ response, headers: merged });
  });
  await page.addInitScript(() => {
    const violations: string[] = [];
    (window as unknown as { __cspViolations: string[] }).__cspViolations = violations;
    document.addEventListener('securitypolicyviolation', (event) => {
      violations.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
}

test.describe('content security policy', () => {
  test('the policy is present and has no unsafe-inline script or style', () => {
    expect(CSP).toContain("script-src 'self'");
    expect(CSP).toContain("style-src 'self'");
    expect(CSP).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(CSP).not.toMatch(/style-src 'self' 'unsafe-inline'/);
  });

  for (const path of PAGES) {
    test(`${path} loads with no policy violations`, async ({ page }) => {
      await enforcePolicy(page);
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const violations = await page.evaluate(
        () => (window as unknown as { __cspViolations: string[] }).__cspViolations,
      );
      expect(violations).toEqual([]);
      await expect(page.locator('h1').first()).toBeVisible();
    });
  }
});
