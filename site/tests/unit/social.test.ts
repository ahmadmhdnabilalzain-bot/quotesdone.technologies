/** The company's social accounts: one data file, five https links in the owner's order. */
import { describe, expect, it } from 'vitest';
import { SOCIAL_LINKS } from '../../src/lib/social.ts';
import { organizationJsonLd } from '../../src/lib/seo.ts';

describe('social accounts', () => {
  it('lists exactly the five accounts, in the owner order', () => {
    expect(SOCIAL_LINKS.map((link) => link.name)).toEqual(['Instagram', 'LinkedIn', 'TikTok', 'YouTube', 'Facebook']);
    expect(SOCIAL_LINKS.map((link) => link.url)).toEqual([
      'https://www.instagram.com/quotesdone.technologies',
      'https://www.linkedin.com/company/quotesdone/',
      'https://www.tiktok.com/@quotesdone.technologies',
      'https://youtube.com/@quotesdone.technologies',
      'https://www.facebook.com/share/1Bm84ttJGy/',
    ]);
  });

  it('uses https on every link and no X or Twitter account', () => {
    for (const link of SOCIAL_LINKS) {
      expect(link.url, link.name).toMatch(/^https:\/\/[^\s]+$/);
    }
    expect(JSON.stringify(SOCIAL_LINKS)).not.toMatch(/x\.com|twitter\.com/i);
  });

  it('has unique networks and unique addresses', () => {
    expect(new Set(SOCIAL_LINKS.map((link) => link.network)).size).toBe(SOCIAL_LINKS.length);
    expect(new Set(SOCIAL_LINKS.map((link) => link.url)).size).toBe(SOCIAL_LINKS.length);
  });

  it('the organisation JSON-LD sameAs is the same five addresses, in the same order', () => {
    const org = organizationJsonLd('https://example.test');
    expect(org.sameAs).toEqual(SOCIAL_LINKS.map((link) => link.url));
  });
});
