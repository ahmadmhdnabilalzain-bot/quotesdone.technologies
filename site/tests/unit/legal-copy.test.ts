/** Privacy, terms, consent and contact-sidebar copy: what must be said, and what must never be printed. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import contact from '../../src/content/en/contact.json';
import pages from '../../src/content/en/pages.json';
import { findContentViolations } from '../../scripts/content-rules.mjs';

const CONTENT_DIR = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'src', 'content', 'en');

/** Every English content file as text, so one check covers the whole site's visible copy. */
function allContentText(dir: string): string {
  return readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return [allContentText(path)];
      return entry.name.endsWith('.json') ? [readFileSync(path, 'utf8')] : [];
    })
    .join('\n');
}

const privacyText = JSON.stringify(pages.privacy);
const termsText = JSON.stringify(pages.terms);
const consentText = `${contact.form.fields.privacy.before} ${contact.form.fields.privacy.linkLabel} ${contact.form.fields.privacy.after}`;

describe('privacy page', () => {
  it('has no developer note and no lawyer placeholder', () => {
    expect(pages.privacy).not.toHaveProperty('devNote');
    expect(privacyText).not.toContain('LAWYER');
  });

  it('says what is collected, why, and on what basis', () => {
    expect(privacyText).toMatch(/name, your work e-mail address, your company/);
    expect(privacyText).toMatch(/consent/i);
    expect(privacyText).toMatch(/hidden field/);
  });

  it('says the provider may process outside the UAE', () => {
    expect(privacyText).toMatch(/outside the UAE/);
  });

  it('says the IP address is used only to limit requests, and retention is 12 months', () => {
    expect(privacyText).toMatch(/IP address/);
    expect(privacyText).toMatch(/limit repeated requests/);
    expect(privacyText).toMatch(/12 months/);
  });

  it('gives rights, how to use them through the form, and the complaint route', () => {
    expect(privacyText).toMatch(/Privacy request/);
    expect(privacyText).toMatch(/UAE Data Office/);
    expect(privacyText).toMatch(/correct or erase|erase/);
  });

  it('covers security, breach notice, children and changes', () => {
    expect(privacyText).toMatch(/encrypted connection/);
    expect(privacyText).toMatch(/breach/);
    expect(privacyText).toMatch(/not directed at children/);
    expect(privacyText).toMatch(/update this notice/);
  });

  it('has a date', () => {
    expect(privacyText).toMatch(/Last updated \d{1,2} [A-Z][a-z]+ 2026/);
  });
});

describe('terms page', () => {
  it('has no developer note and no lawyer placeholder', () => {
    expect(pages.terms).not.toHaveProperty('devNote');
    expect(termsText).not.toContain('LAWYER');
  });

  it('states that the site is information, not an offer, and promises no feature, date or price', () => {
    expect(termsText).toMatch(/not an offer/);
    expect(termsText).toMatch(/feature|module/);
    expect(termsText).toMatch(/price/);
  });

  it('says each product has its own terms', () => {
    expect(JSON.stringify(pages)).toMatch(/own terms/);
  });

  it('states that nothing is advice', () => {
    expect(termsText).toMatch(/not legal[^.]*advice/);
  });

  it('claims ownership and never claims registration or the registered sign', () => {
    expect(termsText).toMatch(/belong to QuotesDone Technologies/);
    expect(termsText).not.toMatch(/registered/i);
    expect(termsText).not.toContain('®');
  });

  it('restricts the form to people aged 18 or over', () => {
    expect(termsText).toMatch(/18/);
  });

  it('keeps the liability carve-out for what the law does not allow to be limited', () => {
    expect(termsText).toMatch(/does not allow to be limited/);
  });

  it('is governed by UAE law with the Dubai courts', () => {
    expect(termsText).toMatch(/United Arab Emirates/);
    expect(termsText).toMatch(/courts of the Emirate of Dubai/);
  });

  it('cites no law article numbers', () => {
    expect(termsText).not.toMatch(/Article \d/);
  });

  it('has a date', () => {
    expect(termsText).toMatch(/Last updated \d{1,2} [A-Z][a-z]+ 2026/);
  });
});

describe('consent box', () => {
  it('covers processing by the hosting and e-mail provider outside the UAE', () => {
    expect(consentText).toMatch(/hosting and e-mail provider/);
    expect(consentText).toMatch(/outside the UAE/);
  });

  it('links the privacy page', () => {
    expect(contact.form.fields.privacy.href).toBe('/privacy/');
  });
});

describe('contact sidebar', () => {
  const sidebar = contact.sidebar.products;

  it('carries no e-mail address and no mailto link', () => {
    expect(JSON.stringify(contact.sidebar)).not.toMatch(/mailto:|@/);
  });

  it('links Sonobolt by its website and QuotesDone by its .ae contact page', () => {
    expect(sidebar.find((item) => item.product === 'Sonobolt')).toEqual({
      product: 'Sonobolt',
      label: 'sonobolt.com',
      href: 'https://sonobolt.com',
    });
    expect(sidebar.find((item) => item.product === 'QuotesDone')).toEqual({
      product: 'QuotesDone',
      label: 'quotesdone.ae/contact',
      href: 'https://quotesdone.ae/contact',
    });
  });
});

describe('visible copy of the legal pages and the form', () => {
  it('passes the copy rules (no banned words, no em dash, no L.L.C., no placeholders)', () => {
    expect(findContentViolations(JSON.stringify([pages.privacy, pages.terms, contact.form]))).toEqual([]);
  });

  it('prints no e-mail address anywhere in the English content', () => {
    expect(allContentText(CONTENT_DIR)).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  });
});
