/**
 * Typed manifest of the real product screenshots used on the corporate site.
 *
 * Every image is a capture of a PUBLIC page of the live product (see docs/product-media.md and
 * scripts/capture-product-media.mjs). The `captures` facts here must match
 * src/assets/products/captures.json; tests/unit/product-media.test.ts enforces that.
 *
 * Alt text describes what is on screen, not what the product is for. Keep it factual: no claims
 * that the capture does not show.
 */
import type { ImageMetadata } from 'astro';

import quotesdoneDetail from '../assets/products/quotesdone/detail.png';
import quotesdoneHero from '../assets/products/quotesdone/hero.png';
import quotesdonePhone from '../assets/products/quotesdone/phone.png';
import soboltDetail from '../assets/products/sonobolt/detail.png';
import soboltHero from '../assets/products/sonobolt/hero.png';
import soboltPhone from '../assets/products/sonobolt/phone.png';

export const PRODUCT_KEYS = ['quotesdone', 'sonobolt'] as const;
export type ProductKey = (typeof PRODUCT_KEYS)[number];

/** hero and detail are desktop captures in a browser frame; phone is a 390 x 844 capture in a phone frame. */
export const SHOT_VIEWS = ['hero', 'detail', 'phone'] as const;
export type ShotView = (typeof SHOT_VIEWS)[number];

export type ShotFrame = 'browser' | 'phone';

export interface ProductShot {
  product: ProductKey;
  view: ShotView;
  /** Frame that suits the capture: browser for desktop views, phone for the phone view. */
  frame: ShotFrame;
  /** Astro-optimised source. ProductShot.astro hands this to <Picture>. */
  import: ImageMetadata;
  /** Describes what is on screen. */
  alt: string;
  /** Path of the PNG source, relative to src/assets/products. */
  file: string;
  /** The public page the capture was taken from. Never app.sonobolt.com. */
  sourceUrl: string;
  /** ISO date (YYYY-MM-DD) the capture was taken. */
  capturedOn: string;
  /** Viewport in CSS pixels. */
  viewport: { width: number; height: number };
}

const CAPTURED_ON = '2026-12-03';

export const PRODUCT_SHOTS: readonly ProductShot[] = [
  {
    product: 'quotesdone',
    view: 'hero',
    frame: 'browser',
    import: quotesdoneHero,
    alt: 'QuotesDone home page: the headline "Anonymous quotes from licence-checked UAE suppliers", with the "Describe your job" form and a Check my job button.',
    file: 'quotesdone/hero.png',
    sourceUrl: 'https://quotesdone.com/',
    capturedOn: CAPTURED_ON,
    viewport: { width: 1440, height: 900 },
  },
  {
    product: 'quotesdone',
    view: 'detail',
    frame: 'browser',
    import: quotesdoneDetail,
    alt: 'QuotesDone "How it works" section: "From drawing to decision, without a phone call", with a sample job comparing supplier quotes for SPC flooring in a Dubai villa.',
    file: 'quotesdone/detail.png',
    sourceUrl: 'https://quotesdone.com/',
    capturedOn: CAPTURED_ON,
    viewport: { width: 1440, height: 900 },
  },
  {
    product: 'quotesdone',
    view: 'phone',
    frame: 'phone',
    import: quotesdonePhone,
    alt: 'QuotesDone home page on a phone: the headline "Anonymous quotes from licence-checked UAE suppliers" above the "Describe your job" form.',
    file: 'quotesdone/phone.png',
    sourceUrl: 'https://quotesdone.com/',
    capturedOn: CAPTURED_ON,
    viewport: { width: 390, height: 844 },
  },
  {
    product: 'sonobolt',
    view: 'hero',
    frame: 'browser',
    import: soboltHero,
    alt: 'Sonobolt home page: the headline "Bring the songs. We’ll play the set.", the line "One continuous DJ mix, made from your music", a Start a mix button and the price AED 99 per hour of mix.',
    file: 'sonobolt/hero.png',
    sourceUrl: 'https://sonobolt.com/',
    capturedOn: CAPTURED_ON,
    viewport: { width: 1440, height: 900 },
  },
  {
    product: 'sonobolt',
    view: 'detail',
    frame: 'browser',
    import: soboltDetail,
    alt: 'Sonobolt pricing page: the "What’s included" list (one continuous DJ mix in a single file, a tracklist with BPM, key and energy, a 24-hour private download link) and the "How the price is worked out" explanation.',
    file: 'sonobolt/detail.png',
    sourceUrl: 'https://sonobolt.com/pricing/',
    capturedOn: CAPTURED_ON,
    viewport: { width: 1440, height: 900 },
  },
  {
    product: 'sonobolt',
    view: 'phone',
    frame: 'phone',
    import: soboltPhone,
    alt: 'Sonobolt home page on a phone: the headline "Bring the songs. We’ll play the set.", a Start a mix button, and the list of sections below it.',
    file: 'sonobolt/phone.png',
    sourceUrl: 'https://sonobolt.com/',
    capturedOn: CAPTURED_ON,
    viewport: { width: 390, height: 844 },
  },
];

/** Returns the capture for one product and view. Throws if the manifest is incomplete. */
export function getProductShot(product: ProductKey, view: ShotView): ProductShot {
  const shot = PRODUCT_SHOTS.find((s) => s.product === product && s.view === view);
  if (!shot) throw new Error(`no product shot for ${product}/${view}`);
  return shot;
}
