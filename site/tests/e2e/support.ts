/** Shared e2e data: the routes of the built site and the console watcher. */
import type { Page } from '@playwright/test';

/** Every public route in the built site (sitemap.xml, minus the 404). */
export const ROUTES = [
  '/',
  '/products',
  '/products/sonobolt',
  '/products/quotesdone',
  '/products/mubinflow',
  '/approach',
  '/company',
  '/contact',
  '/legal',
  '/privacy',
  '/terms',
  '/accessibility',
] as const;

/** Widths the brief names: small phone, phone, tablet, laptop, desktop, large desktop. */
export const WIDTHS = [320, 390, 768, 1280, 1440, 1920] as const;

/** Collects console errors and uncaught exceptions for the life of a test. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}
