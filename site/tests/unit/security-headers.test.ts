import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INDEXING_ENABLED } from '../../src/lib/site.ts';

const headers = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8');

function headerValue(name: string): string | undefined {
  const line = headers.split('\n').find((row) => row.trim().startsWith(`${name}:`));
  return line?.trim().slice(name.length + 1).trim();
}

describe('public/_headers', () => {
  it('sends X-Robots-Tag noindex only while the launch switch is off', () => {
    const robots = headerValue('X-Robots-Tag');
    if (INDEXING_ENABLED) {
      expect(robots).toBeUndefined();
    } else {
      expect(robots).toBe('noindex, nofollow');
    }
  });

  it('keeps style-src free of unsafe-inline (only the style attribute is relaxed)', () => {
    const csp = headerValue('Content-Security-Policy') ?? '';
    expect(csp).toContain("style-src 'self';");
    expect(csp).not.toMatch(/style-src 'self' 'unsafe-inline'/);
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
  });

  it('sets HSTS for one year without includeSubDomains', () => {
    expect(headerValue('Strict-Transport-Security')).toBe('max-age=31536000');
  });

  it('forbids framing and object embeds', () => {
    expect(headerValue('X-Frame-Options')).toBe('DENY');
    expect(headerValue('Content-Security-Policy')).toContain("object-src 'none'");
    expect(headerValue('Content-Security-Policy')).toContain("frame-ancestors 'none'");
  });
});
