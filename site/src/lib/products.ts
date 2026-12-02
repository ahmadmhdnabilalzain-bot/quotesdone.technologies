/**
 * Portfolio data: the single source for the company's products (master brief section 11.2).
 *
 * One JSON file per product in src/content/en/products/. Each file is validated here when the
 * module loads, so a wrong status, a non-https product URL or a mismatched CTA fails the build with
 * the file name in the message, instead of reaching a page. The display order is the order below.
 */
import sonobolt from '../content/en/products/sonobolt.json';
import quotesdone from '../content/en/products/quotesdone.json';
import mubinflow from '../content/en/products/mubinflow.json';
import pages from '../content/en/pages.json';
import { COMPANY } from './site.ts';

export type ProductSlug = 'sonobolt' | 'quotesdone' | 'mubinflow';
export type ProductStatus = 'live' | 'private-preview' | 'in-development';

export interface ProductWorkflow {
  /** Sub-heading for the workflow. Empty when the product has only one. */
  title: string;
  steps: string[];
}

export interface ProductDetail {
  /** The page's h1: the master brief's "opening headline". */
  opening: string;
  supporting: string;
  howItWorks: ProductWorkflow[];
  goodToKnow?: { heading: string; items: string[] };
  /** A short paragraph that keeps a product's own positioning (Sonobolt: a prepared mix is not a live DJ). */
  note?: string;
  coverage?: { heading: string; intro: string; items: string[] };
  whereItStands?: { heading: string; body: string };
  cta: { label: string; href: string };
  /** schema.org applicationCategory. Required for live products (SoftwareApplication JSON-LD). */
  applicationCategory?: string;
  seo: { title: string; description: string };
}

export interface PortfolioProduct {
  slug: ProductSlug;
  name: string;
  /** Sentence case, e.g. "Music technology". Shown as the eyebrow. */
  category: string;
  status: ProductStatus;
  /** Label shown next to the status dot, e.g. "Live product" or "In development". */
  statusLabel: string;
  /** Portfolio headline on the index and the home page. */
  headline: string;
  shortDescription: string;
  corporatePath: string;
  /** The product's own site. Absent for MubinFlow, which has none yet. Present for a live product; may be present while in development. */
  externalUrl?: string;
  primaryActionLabel: string;
  primaryActionHref: string;
  detail: ProductDetail;
}

const STATUSES: readonly ProductStatus[] = ['live', 'private-preview', 'in-development'];
const SLUGS: readonly ProductSlug[] = ['sonobolt', 'quotesdone', 'mubinflow'];

/* ---- validation -------------------------------------------------------------------------- */

type Obj = Record<string, unknown>;

function fail(source: string, problem: string): never {
  throw new Error(`[products] ${source}: ${problem}`);
}

function asObject(value: unknown, where: string, source: string): Obj {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(source, `${where} must be an object`);
  return value as Obj;
}

function text(obj: Obj, key: string, source: string, where = key): string {
  const value = obj[key];
  if (typeof value !== 'string' || value.trim() === '') fail(source, `"${where}" must be a non-empty string`);
  return value;
}

function optionalText(obj: Obj, key: string, source: string): string | undefined {
  return obj[key] === undefined ? undefined : text(obj, key, source);
}

function textList(obj: Obj, key: string, source: string, where = key): string[] {
  const value = obj[key];
  if (!Array.isArray(value) || value.length === 0) fail(source, `"${where}" must be a non-empty list`);
  return value.map((item, i) => {
    if (typeof item !== 'string' || item.trim() === '') fail(source, `"${where}[${i}]" must be a non-empty string`);
    return item;
  });
}

/** Internal path ("/contact") or an https URL. Nothing else is linked from the portfolio. */
function isSafeHref(href: string): boolean {
  return /^\/(?!\/)/.test(href) || /^https:\/\/[^\s]+$/.test(href);
}

function parseWorkflows(raw: unknown, source: string): ProductWorkflow[] {
  if (!Array.isArray(raw)) fail(source, '"detail.howItWorks" must be a list');
  return raw.map((item, i) => {
    const obj = asObject(item, `detail.howItWorks[${i}]`, source);
    return { title: typeof obj.title === 'string' ? obj.title : '', steps: textList(obj, 'steps', source, `detail.howItWorks[${i}].steps`) };
  });
}

/**
 * Validates one product file and returns it typed. Exported for the unit tests; the module-level
 * list below calls it for every product, so a bad file stops the build.
 */
export function parseProduct(raw: unknown, source: string): PortfolioProduct {
  const obj = asObject(raw, 'the file', source);
  const slug = text(obj, 'slug', source) as ProductSlug;
  if (!SLUGS.includes(slug)) fail(source, `unknown slug "${slug}"`);
  const status = text(obj, 'status', source) as ProductStatus;
  if (!STATUSES.includes(status)) fail(source, `unknown status "${status}"`);

  const externalUrl = optionalText(obj, 'externalUrl', source);
  if (status === 'live' && !externalUrl) fail(source, 'a live product needs an externalUrl');
  // A product in development may already have its own site up (Sonobolt): the link is allowed, the status is not "live".
  if (externalUrl && !/^https:\/\/[^\s]+$/.test(externalUrl)) fail(source, `externalUrl must be https: ${externalUrl}`);

  const corporatePath = text(obj, 'corporatePath', source);
  if (corporatePath !== `/products/${slug}`) fail(source, `corporatePath must be "/products/${slug}"`);

  const primaryActionHref = text(obj, 'primaryActionHref', source);
  const expectedHref = externalUrl ?? corporatePath;
  if (primaryActionHref !== expectedHref) fail(source, `primaryActionHref must be "${expectedHref}"`);

  const detailObj = asObject(obj.detail, 'detail', source);
  const cta = asObject(detailObj.cta, 'detail.cta', source);
  const ctaHref = text(cta, 'href', source, 'detail.cta.href');
  if (!isSafeHref(ctaHref)) fail(source, `detail.cta.href must be an internal path or https: ${ctaHref}`);

  const seo = asObject(detailObj.seo, 'detail.seo', source);
  const seoDescription = text(seo, 'description', source, 'detail.seo.description');
  if (seoDescription.length < 110 || seoDescription.length > 160) fail(source, `detail.seo.description is ${seoDescription.length} characters (110 to 160)`);
  const seoTitle = text(seo, 'title', source, 'detail.seo.title');
  if (seoTitle.length > 60) fail(source, `detail.seo.title is ${seoTitle.length} characters (60 at most)`);

  const goodRaw = detailObj.goodToKnow === undefined ? undefined : asObject(detailObj.goodToKnow, 'detail.goodToKnow', source);
  const coverageRaw = detailObj.coverage === undefined ? undefined : asObject(detailObj.coverage, 'detail.coverage', source);
  const statusNoteRaw = detailObj.whereItStands === undefined ? undefined : asObject(detailObj.whereItStands, 'detail.whereItStands', source);

  const detail: ProductDetail = {
    opening: text(detailObj, 'opening', source, 'detail.opening'),
    supporting: text(detailObj, 'supporting', source, 'detail.supporting'),
    howItWorks: parseWorkflows(detailObj.howItWorks, source),
    note: optionalText(detailObj, 'note', source),
    cta: { label: text(cta, 'label', source, 'detail.cta.label'), href: ctaHref },
    seo: { title: seoTitle, description: seoDescription },
  };
  if (goodRaw) detail.goodToKnow = { heading: text(goodRaw, 'heading', source, 'detail.goodToKnow.heading'), items: textList(goodRaw, 'items', source, 'detail.goodToKnow.items') };
  if (coverageRaw) {
    detail.coverage = {
      heading: text(coverageRaw, 'heading', source, 'detail.coverage.heading'),
      intro: text(coverageRaw, 'intro', source, 'detail.coverage.intro'),
      items: textList(coverageRaw, 'items', source, 'detail.coverage.items'),
    };
  }
  if (statusNoteRaw) {
    detail.whereItStands = { heading: text(statusNoteRaw, 'heading', source, 'detail.whereItStands.heading'), body: text(statusNoteRaw, 'body', source, 'detail.whereItStands.body') };
  }
  const applicationCategory = optionalText(detailObj, 'applicationCategory', source);
  if (applicationCategory) detail.applicationCategory = applicationCategory;
  if (status === 'live' && !applicationCategory) fail(source, 'a live product needs detail.applicationCategory (SoftwareApplication JSON-LD)');

  return {
    slug,
    name: text(obj, 'name', source),
    category: text(obj, 'category', source),
    status,
    statusLabel: text(obj, 'statusLabel', source),
    headline: text(obj, 'headline', source),
    shortDescription: text(obj, 'shortDescription', source),
    corporatePath,
    externalUrl,
    primaryActionLabel: text(obj, 'primaryActionLabel', source),
    primaryActionHref,
    detail,
  };
}

/* ---- the portfolio -------------------------------------------------------------------------- */

/** Display order: Sonobolt, QuotesDone, MubinFlow. */
export const products: readonly PortfolioProduct[] = [
  parseProduct(sonobolt, 'products/sonobolt.json'),
  parseProduct(quotesdone, 'products/quotesdone.json'),
  parseProduct(mubinflow, 'products/mubinflow.json'),
];

const seen = new Set<string>();
for (const product of products) {
  if (seen.has(product.slug)) fail(product.slug, 'duplicate slug');
  seen.add(product.slug);
}

export function getProduct(slug: string): PortfolioProduct {
  const found = products.find((p) => p.slug === slug);
  if (!found) throw new Error(`[products] unknown product slug "${slug}"`);
  return found;
}

/** The product after this one in display order; the last product wraps to the first. */
export function nextProduct(slug: string): PortfolioProduct {
  const i = products.findIndex((p) => p.slug === slug);
  if (i === -1) throw new Error(`[products] unknown product slug "${slug}"`);
  return products[(i + 1) % products.length] as PortfolioProduct;
}

/** The status dot's state for the `.status` component. Meaning is always in the text too. */
export function statusState(status: ProductStatus): 'live' | 'in-development' {
  return status === 'live' ? 'live' : 'in-development';
}

/** SoftwareApplication JSON-LD for a live product: name, url, description, category, publisher. No ratings or offers. */
export function softwareApplicationJsonLd(product: PortfolioProduct): Record<string, unknown> | null {
  if (product.status !== 'live' || !product.externalUrl || !product.detail.applicationCategory) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    url: product.externalUrl,
    description: product.shortDescription,
    applicationCategory: product.detail.applicationCategory,
    publisher: { '@type': 'Organization', name: COMPANY.name },
  };
}

/* ---- compatibility helpers for files that predate this module (Footer, sitemap, StatusBadge) ---- */

/** The portfolio entry type under its old name. */
export type Product = PortfolioProduct;

/** The product's own site origin, or undefined for a product with none (MubinFlow). */
export function productOrigin(product: PortfolioProduct): string | undefined {
  return product.externalUrl ? new URL(product.externalUrl).origin : undefined;
}

/** Label for a status key: the portfolio statuses plus the legacy keys used by old components. */
export function statusLabel(status: string): string {
  const labels = pages.status as Record<string, string>;
  return labels[status] ?? status;
}
