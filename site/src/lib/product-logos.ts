/**
 * The product logos shown on the corporate site (owner direction, ledger #69: a product is shown by
 * its own logo, never by a screenshot of its website). Files and plate settings live in
 * src/assets/products/logos/logos.json, which scripts/make-hero-screens.mjs reads too.
 */
import type { ImageMetadata } from 'astro';
import settings from '../assets/products/logos/logos.json';
import mubinflow from '../assets/products/logos/mubinflow.svg';
import quotesdone from '../assets/products/logos/quotesdone-word-paper.png';
import sonobolt from '../assets/products/logos/sonobolt.svg';
import type { ProductSlug } from './products.ts';

export interface ProductLogo {
  image: ImageMetadata;
  /** The product's own dark brand ground, as a hex colour. */
  ground: string;
  /** Share of the plate's width the logo takes, 0 to 1. */
  fit: number;
}

const IMAGES: Record<ProductSlug, ImageMetadata> = { sonobolt, quotesdone, mubinflow };

export function getProductLogo(slug: ProductSlug): ProductLogo {
  const entry = settings[slug];
  if (!/^#[0-9a-f]{6}$/.test(entry.ground)) throw new Error(`[product-logos] ${slug}: ground must be a hex colour`);
  if (!(entry.fit > 0 && entry.fit <= 1)) throw new Error(`[product-logos] ${slug}: fit must be within 0 to 1`);
  return { image: IMAGES[slug], ground: entry.ground, fit: entry.fit };
}
