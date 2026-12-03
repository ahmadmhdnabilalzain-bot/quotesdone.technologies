import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PRODUCT_KEYS, PRODUCT_SHOTS, SHOT_VIEWS, getProductShot } from '../../src/lib/product-media.ts';

const here = dirname(fileURLToPath(import.meta.url));
const PRODUCTS_DIR = resolve(here, '../../src/assets/products');

interface CaptureRecord {
  product: string;
  view: string;
  file: string;
  sourceUrl: string;
  capturedOn: string;
  viewport: string;
  deviceScaleFactor: number;
  bytes: number;
}

const captures = (JSON.parse(readFileSync(join(PRODUCTS_DIR, 'captures.json'), 'utf8')) as { captures: CaptureRecord[] }).captures;

/** Width and height from a PNG's IHDR chunk (bytes 16-23, big-endian). */
function pngSize(file: string): { width: number; height: number } {
  const header = readFileSync(file).subarray(0, 24);
  expect(header.subarray(1, 4).toString('ascii')).toBe('PNG');
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
}

const ALLOWED_HOSTS = ['quotesdone.com', 'sonobolt.com'];

describe('product media manifest', () => {
  it('has exactly one shot for every product and view', () => {
    for (const product of PRODUCT_KEYS) {
      for (const view of SHOT_VIEWS) {
        const matches = PRODUCT_SHOTS.filter((s) => s.product === product && s.view === view);
        expect(matches, `${product}/${view}`).toHaveLength(1);
      }
    }
    expect(PRODUCT_SHOTS).toHaveLength(PRODUCT_KEYS.length * SHOT_VIEWS.length);
  });

  it('returns a shot from getProductShot and throws for a missing one', () => {
    expect(getProductShot('sonobolt', 'hero').product).toBe('sonobolt');
    expect(() => getProductShot('mubinflow' as never, 'hero')).toThrow(/no product shot/);
  });

  it('uses the browser frame for desktop views and the phone frame for phone', () => {
    for (const shot of PRODUCT_SHOTS) {
      expect(shot.frame, `${shot.product}/${shot.view}`).toBe(shot.view === 'phone' ? 'phone' : 'browser');
    }
  });

  it('matches the provenance file for every shot (source, date, viewport, file)', () => {
    expect(captures).toHaveLength(PRODUCT_SHOTS.length);
    for (const shot of PRODUCT_SHOTS) {
      const record = captures.find((r) => r.product === shot.product && r.view === shot.view);
      expect(record, `${shot.product}/${shot.view} has no capture record`).toBeDefined();
      expect(record?.file).toBe(shot.file);
      expect(record?.sourceUrl).toBe(shot.sourceUrl);
      expect(record?.capturedOn).toBe(shot.capturedOn);
      expect(record?.viewport).toBe(`${shot.viewport.width}x${shot.viewport.height}`);
    }
  });

  it('stores each PNG at viewport size times its device scale factor', () => {
    for (const record of captures) {
      const file = join(PRODUCTS_DIR, record.file);
      expect(existsSync(file), file).toBe(true);
      const [vw, vh] = record.viewport.split('x').map(Number);
      expect(pngSize(file), record.file).toEqual({ width: (vw ?? 0) * record.deviceScaleFactor, height: (vh ?? 0) * record.deviceScaleFactor });
    }
  });

  it('only sources from public product pages on allowlisted hosts, never app.sonobolt.com', () => {
    for (const shot of PRODUCT_SHOTS) {
      const host = new URL(shot.sourceUrl).hostname;
      expect(ALLOWED_HOSTS, shot.sourceUrl).toContain(host);
      expect(host).not.toBe('app.sonobolt.com');
    }
  });

  it('has descriptive alt text that claims nothing the capture does not show', () => {
    for (const shot of PRODUCT_SHOTS) {
      expect(shot.alt.length, `${shot.product}/${shot.view} alt`).toBeGreaterThanOrEqual(60);
      expect(shot.alt).not.toMatch(/app\.sonobolt|L\.L\.C|best|award|#1|leading/i);
    }
  });

  it('keeps capture dates in ISO format', () => {
    for (const shot of PRODUCT_SHOTS) expect(shot.capturedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
