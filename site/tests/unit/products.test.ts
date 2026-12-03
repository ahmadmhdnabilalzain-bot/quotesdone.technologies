/** Portfolio data: order, statuses, CTA rules, SEO lengths, JSON-LD gate and copy rules. */
import { describe, expect, it } from 'vitest';
import {
  getProduct,
  nextProduct,
  parseProduct,
  products,
  softwareApplicationJsonLd,
  statusState,
  type PortfolioProduct,
} from '../../src/lib/products.ts';
import { findContentViolations } from '../../scripts/content-rules.mjs';
import sonobolt from '../../src/content/en/products/sonobolt.json';
import quotesdone from '../../src/content/en/products/quotesdone.json';
import mubinflow from '../../src/content/en/products/mubinflow.json';
import productsPage from '../../src/content/en/products-page.json';

const byName = (slug: string): PortfolioProduct => getProduct(slug);

/**
 * Rule matches that come from the brief's own draft copy and are kept on purpose (master brief
 * section 12: the draft copy wins over the banned-word list). Sonobolt's headline sentence
 * "ready to play from the first bar to the last" matches the unprovable-claim rule on "the first".
 * It describes the mix's first bar, not a ranking, so it stays. Nothing else is exempt.
 */
const BRIEF_DRAFT_EXEMPTIONS: Array<{ rule: string; match: string }> = [
  { rule: 'unprovable-claim', match: 'the first' },
];

describe('portfolio order and statuses', () => {
  it('lists Sonobolt, QuotesDone and MubinFlow in that order', () => {
    expect(products.map((p) => p.slug)).toEqual(['sonobolt', 'quotesdone', 'mubinflow']);
  });

  it('gives each product its status and label', () => {
    expect(products.map((p) => [p.status, p.statusLabel])).toEqual([
      ['in-development', 'Launching soon'],
      ['live', 'Live product'],
      ['available', 'Available'],
    ]);
  });

  it('uses the sentence-case category names from the brief', () => {
    expect(products.map((p) => p.category)).toEqual(['Music technology', 'Smart procurement', 'HR, payroll and operations']);
  });

  it('maps statuses to the two .status dot states', () => {
    expect(statusState('live')).toBe('live');
    expect(statusState('available')).toBe('live');
    expect(statusState('in-development')).toBe('in-development');
    expect(statusState('private-preview')).toBe('in-development');
  });
});

describe('CTA and link rules', () => {
  it('MubinFlow is available on sale and its own https site is the primary action', () => {
    const m = byName('mubinflow');
    expect(m.status).toBe('available');
    expect(m.statusLabel).toBe('Available');
    expect(m.externalUrl).toBe('https://mubinflow.ae');
    expect(m.primaryActionHref).toBe('https://mubinflow.ae');
    expect(m.detail.cta).toEqual({ label: 'Visit mubinflow.ae', href: 'https://mubinflow.ae' });
  });

  it('MubinFlow carries the status line and never says it is in development, launching or in early access', () => {
    const m = byName('mubinflow');
    expect(m.detail.whereItStands?.body).toBe('Delivered customised for each client.');
    expect(JSON.stringify(m)).not.toMatch(/in development|in-development|coming soon|launching|early access|not yet available/i);
  });

  it('QuotesDone is live and its https site is the primary action', () => {
    const q = byName('quotesdone');
    expect(q.status).toBe('live');
    expect(q.externalUrl).toMatch(/^https:\/\/[a-z.-]+$/);
    expect(q.primaryActionHref).toBe(q.externalUrl);
    expect(q.detail.cta.href).toBe(q.externalUrl);
  });

  it('Sonobolt is not live (launching soon), but its own https site is still the primary action', () => {
    const s = byName('sonobolt');
    expect(s.status).toBe('in-development');
    expect(s.statusLabel).toBe('Launching soon');
    expect(s.externalUrl).toBe('https://sonobolt.com');
    expect(s.primaryActionHref).toBe(s.externalUrl);
    expect(s.detail.cta).toEqual({ label: 'Visit Sonobolt', href: 'https://sonobolt.com' });
  });

  it('Sonobolt carries its status note: the site is up and ordering is not open', () => {
    expect(byName('sonobolt').detail.whereItStands?.body).toBe(
      'Sonobolt is in its final stage of development. The product site is up at sonobolt.com and ordering is not open yet.',
    );
  });

  it('Sonobolt links to sonobolt.com and never to the parked app subdomain', () => {
    const s = byName('sonobolt');
    expect(s.externalUrl).toBe('https://sonobolt.com');
    expect(JSON.stringify(s)).not.toContain('app.sonobolt.com');
  });

  it('every corporate path is the product slug under /products', () => {
    for (const p of products) expect(p.corporatePath).toBe(`/products/${p.slug}`);
  });
});

describe('lookup helpers', () => {
  it('getProduct throws for an unknown slug', () => {
    expect(() => getProduct('manar-one')).toThrow(/unknown product slug/);
  });

  it('nextProduct follows display order and wraps', () => {
    expect(nextProduct('sonobolt').slug).toBe('quotesdone');
    expect(nextProduct('quotesdone').slug).toBe('mubinflow');
    expect(nextProduct('mubinflow').slug).toBe('sonobolt');
  });

});

describe('validation', () => {
  const valid = JSON.parse(JSON.stringify(mubinflow)) as Record<string, unknown>;
  const withChange = (change: Record<string, unknown>) => ({ ...valid, ...change });

  it('accepts the shipped files', () => {
    expect(() => parseProduct(sonobolt, 'sonobolt.json')).not.toThrow();
    expect(() => parseProduct(quotesdone, 'quotesdone.json')).not.toThrow();
    expect(() => parseProduct(mubinflow, 'mubinflow.json')).not.toThrow();
  });

  it('accepts a product in development that already has its own https site', () => {
    expect(() => parseProduct(withChange({ externalUrl: 'https://mubinflow.example', primaryActionHref: 'https://mubinflow.example' }), 'ok.json')).not.toThrow();
  });

  it('rejects a product in development whose primary action points at the wrong place', () => {
    expect(() => parseProduct(withChange({ externalUrl: 'https://mubinflow.example' }), 'bad.json')).toThrow(/primaryActionHref must be/);
  });

  it('rejects a live or available product without an external URL', () => {
    expect(() => parseProduct(withChange({ status: 'live', externalUrl: undefined }), 'bad.json')).toThrow(/live product needs an externalUrl/);
    expect(() => parseProduct(withChange({ status: 'available', externalUrl: undefined }), 'bad.json')).toThrow(/available product needs an externalUrl/);
  });

  it('rejects an unknown status and a non-https URL', () => {
    expect(() => parseProduct(withChange({ status: 'maybe' }), 'bad.json')).toThrow(/unknown status/);
    expect(() =>
      parseProduct({ ...sonobolt, externalUrl: 'http://sonobolt.com', primaryActionHref: 'http://sonobolt.com' }, 'bad.json'),
    ).toThrow(/must be https/);
  });

  it('rejects a primary action that does not match the product link', () => {
    expect(() => parseProduct({ ...sonobolt, primaryActionHref: 'https://example.com' }, 'bad.json')).toThrow(/primaryActionHref must be/);
  });

  it('rejects a description outside the 110 to 160 character range', () => {
    const short = { ...sonobolt, detail: { ...sonobolt.detail, seo: { ...sonobolt.detail.seo, description: 'Too short.' } } };
    expect(() => parseProduct(short, 'bad.json')).toThrow(/110 to 160/);
  });
});

describe('SEO and structured data', () => {
  it('every product has a unique title of 60 characters or fewer that names the company', () => {
    const titles = products.map((p) => p.detail.seo.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const title of titles) {
      expect(title).toMatch(/\. QuotesDone Technologies$/);
      expect(title.length).toBeLessThanOrEqual(60);
    }
  });

  it('every meta description is 110 to 160 characters', () => {
    for (const p of products) {
      expect(p.detail.seo.description.length).toBeGreaterThanOrEqual(110);
      expect(p.detail.seo.description.length).toBeLessThanOrEqual(160);
    }
  });

  it('SoftwareApplication JSON-LD only for the products on sale, with no ratings or offers', () => {
    expect(softwareApplicationJsonLd(byName('sonobolt'))).toBeNull();
    for (const slug of ['quotesdone', 'mubinflow']) {
      const ld = softwareApplicationJsonLd(byName(slug));
      expect(ld).toMatchObject({
        '@type': 'SoftwareApplication',
        name: byName(slug).name,
        url: byName(slug).externalUrl,
        description: byName(slug).shortDescription,
        publisher: { '@type': 'Organization', name: 'QuotesDone Technologies' },
      });
      expect(ld).toHaveProperty('applicationCategory');
      expect(ld).not.toHaveProperty('aggregateRating');
      expect(ld).not.toHaveProperty('offers');
      expect(ld).not.toHaveProperty('review');
    }
  });
});

describe('Sonobolt and QuotesDone facts', () => {
  it('states the Sonobolt Mix price, length, subscription and deletion as the brief lists them', () => {
    const facts = byName('sonobolt').detail.goodToKnow?.items.join(' ') ?? '';
    expect(facts).toContain('AED 99 per hour');
    expect(facts).toContain('up to 4 hours');
    expect(facts).toContain('No subscription');
    expect(facts).toMatch(/one continuous MP3 file/i);
    expect(facts).not.toMatch(/you choose the length|you set the (duration|length)/i);
    expect(facts).toContain('deleted once the mix is ready');
    expect(byName('sonobolt').detail.note).toMatch(/does not replace a live DJ/);
  });

  it('states the QuotesDone fee, free steps and anonymity without absolute claims', () => {
    const q = byName('quotesdone');
    const facts = q.detail.goodToKnow?.items.join(' ') ?? '';
    expect(facts).toContain('Posting and comparing are free');
    expect(facts).toContain('3% reveal fee applies only to the quotation you choose to open');
    expect(q.shortDescription).toContain('licence-checked');
    expect(facts).toContain('the fee is refunded');
    expect(facts).toContain('except food and beverage');
    expect(facts).toContain('Suppliers do not see your name until you reveal their quote.');
    const everything = JSON.stringify(q);
    expect(everything).not.toMatch(/every supplier|every trade|guaranteed/i);
  });

  it('MubinFlow lists its seven areas and claims no compliance, accuracy or approval', () => {
    const m = byName('mubinflow');
    expect(m.detail.coverage?.items).toHaveLength(7);
    expect(m.detail.coverage?.intro).toBe('The areas MubinFlow covers.');
    expect(JSON.stringify(m)).not.toMatch(/compliant|accurate|certif|approved|regulator|Ministry|decides|calculates pay/i);
  });
});

describe('copy rules', () => {
  it('no product JSON breaks a copy rule, except the exempt brief-draft match', () => {
    for (const [name, json] of [
      ['sonobolt.json', sonobolt],
      ['quotesdone.json', quotesdone],
      ['mubinflow.json', mubinflow],
      ['products-page.json', productsPage],
    ] as const) {
      const violations = findContentViolations(JSON.stringify(json)).filter(
        (v) => !BRIEF_DRAFT_EXEMPTIONS.some((ex) => ex.rule === v.rule && ex.match.toLowerCase() === v.match.toLowerCase()),
      );
      expect(violations, name).toEqual([]);
    }
  });

  it('the brief sentence "from the first bar to the last" is exempt in the rules, and nothing else in the file is flagged', () => {
    expect(findContentViolations(JSON.stringify(sonobolt))).toEqual([]);
  });

  it('the index lede is the brief copy, character for character', () => {
    expect(productsPage.lede).toBe(
      'Each product has its own purpose, audience and experience. What connects them is a belief that software should remove friction, not add another layer of it.',
    );
    expect(productsPage.headline).toBe('Products');
  });
});
