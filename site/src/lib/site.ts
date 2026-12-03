/**
 * Site-wide constants: the ONE place for the indexing switch, the canonical origin and the
 * company identity used in JSON-LD. Wording comes from docs/website/copy-v1.md section 5.
 */

/**
 * LAUNCH SWITCH. While false, every page carries `noindex` and robots.txt disallows everything.
 * Flip to true at launch (milestone M5), after the owner confirms the items in the README
 * "Before launch" list. Nothing else needs to change: Base.astro and robots.txt.ts read this.
 */
export const INDEXING_ENABLED = false;

/**
 * Canonical origin (ledger #183): the owner's .ae domain is the main address of every site, and the
 * .com domain redirects to it. INDEXING_ENABLED stays false until launch.
 */
export const SITE_ORIGIN = 'https://quotesdone-technologies.ae';

/** Locales that have built pages. Add 'ar' when the Arabic pages exist: hreflang switches on by itself. */
export const BUILT_LOCALES = ['en'] as const;
export type Locale = 'en' | 'ar';

/** Company identity. Sole Establishment, never "L.L.C." (copy deck rule 9). */
export const COMPANY = {
  name: 'QuotesDone Technologies',
  form: 'Sole Establishment',
  licence: 'DET Dubai Trader License No. 1633275',
  licenceNumber: '1633275',
  authority: 'Dubai Department of Economy and Tourism',
  locality: 'Dubai',
  country: 'AE',
  countryName: 'United Arab Emirates',
  description: 'A technology company in Dubai that designs software, builds products from it and runs them after launch.',
} as const;

/**
 * Where the contact form POSTs its JSON (components/contact/ContactForm.astro). Empty until the
 * owner confirms a company inbox or CRM endpoint. While empty, the form validates and then says
 * plainly that nothing was sent. Never put a personal address or a guessed endpoint here.
 */
export const CONTACT_ENDPOINT = '';
