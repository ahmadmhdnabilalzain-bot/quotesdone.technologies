import { SITE_ORIGIN } from '../../src/lib/site.ts';

/**
 * The origins a browser may post the enquiry form from: the site's main address, the names that
 * redirect to it, and the Pages preview host. A request's own origin is always allowed too, which
 * covers local runs and per-deployment previews. The names matter only for a browser that sends
 * Origin without Fetch Metadata. A browser that sends Sec-Fetch-Site is held to same-origin instead.
 */
const ALLOWED_ORIGINS: readonly string[] = [
  SITE_ORIGIN,
  'https://www.quotesdone-technologies.ae',
  'https://quotesdone-technologies.com',
  'https://www.quotesdone-technologies.com',
  'https://quotesdone-technologies.pages.dev',
];

/**
 * False for a cross-site browser request. Browsers send Origin on every cross-site POST and
 * Sec-Fetch-Site on every request. When Sec-Fetch-Site is present, only same-origin passes (and
 * "none", a typed address, which cannot carry a form post). Any Origin that is sent must still be on
 * the list or be the request's own origin.
 * A client that sends neither header is not a browser being used against a visitor.
 */
export function fromThisSite(request: Request, formPost = false): boolean {
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  const originOk = origin !== null && (origin === new URL(request.url).origin || ALLOWED_ORIGINS.includes(origin));
  if (origin !== null && !originOk) return false;
  if (site !== null && site !== 'same-origin' && site !== 'none') return false;
  // A form-encoded post needs no preflight, so another website can make a browser send one. It must
  // therefore PROVE where it came from: an allowed Origin, or Sec-Fetch-Site: same-origin.
  if (formPost) return originOk || site === 'same-origin';
  return true;
}
