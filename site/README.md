# QuotesDone Technologies: corporate website (v2)

The parent company's site. It presents the company and its three products (Sonobolt, QuotesDone,
MubinFlow) and links to each product's own site. Static output (Astro 7), with a three.js hero and
GSAP scroll motion as progressive enhancement. Every word is in the HTML: with JavaScript off, every
heading and paragraph is visible and the hero shows its poster.

The plan and the product copy come from `docs/website/MASTER_BRIEF.md` (sections 5, 6, 10, 11, 15) and
the fact-check of the live product sites in `docs/fact-check-2026-12-02.md`.

## Commands

Node 22.23.4 or later (`engines` in `package.json`). From this folder:

| Command | What it does |
| --- | --- |
| `npm ci` | Install exactly the locked dependencies. |
| `npm run dev` | Development server (http://localhost:4321). |
| `npm run build` | Static build to `dist/` (12 pages, sitemap, robots, `og.png`). |
| `npm run preview` | Serve `dist/` on port 4321 (what the e2e tests run against). |
| `npm run lint` | `astro check` (types) and `scripts/lint-source.mjs` (CSS logical properties, no `requestAnimationFrame`, no `any` in the hero and motion code, no three.js on the pre-3D path). |
| `npm test` | Unit tests (vitest): products, copy rules, SEO helpers, contact form, hero geometry, contrast. |
| `npm run check` | Build-time checks on `dist/`: copy rules on visible text, no source maps, titles and descriptions, transfer budgets. Run after `npm run build`. |
| `npm run test:e2e -- --trace off` | Builds, then runs Playwright on the built site (desktop and iPhone 13 emulation). |
| `npm run og` | Re-renders `public/og.png` (the social image) after a logo or colour change. |
| `npm run check:dead` | knip dead-code scan. Fails only on findings not listed in `quality-baseline.json`. |
| `npm run check:dupes` | jscpd duplicate scan. Fails above 2% duplicated lines (`.jscpd.json`). |

Before a release, run in this order: `npm run lint`, `npm test`, `npm run build`, `npm run check`,
`npm run test:e2e -- --trace off`. All five must pass. `npm run check:dead` and `npm run check:dupes`
must pass too. The known findings and their decisions are in `docs/quality-report.md`.

## Structure

```
src/
  pages/            one file per route (index, products/[slug], approach, company, contact, legal,
                    privacy, terms, 404), plus robots.txt, sitemap.xml and hero/[frame].svg (the poster)
  layouts/          Base.astro (head, SEO, header, main, footer), Inner.astro (breadcrumb and H1 for inner pages)
  components/
    Header.astro, Footer.astro
    home/           the seven homepage sections, in order: HeroField, PointOfView, Portfolio,
                    HowWeBuild, Capabilities, Philosophy, HomeCta
    product/        product detail parts (ProductHead, ProductVisual, ProductSteps, ProductRow, ...)
    visuals/        the three product drawings (Sonobolt, QuotesDone, MubinFlow); decorative inline SVG
    contact/        the contact form and page head
    inner/          shared inner-page pieces (identity list, legal links, section)
  content/en/       all visible copy, as JSON (see below)
  lib/              products.ts (product data and validation), site.ts (launch switch, canonical
                    origin, company identity), seo.ts, contact-form.ts, boot.ts, log.ts, budgets.ts, svg.ts
  hero/             the hero: layout (pure geometry), poster (static SVG), scene (three.js), mount (DOM side)
  motion/           the GSAP clock, line reveals and easing
  styles/           tokens.css (every colour, space, size and easing), base.css, ui.css (shared classes),
                    inner.css, motion.css, fonts.css
  assets/logo/      the approved logo SVGs. Do not redraw or recolour them.
  assets/fonts/     the two self-hosted fonts (Archivo, Fragment Mono)
public/             favicon, fonts, og.png, and any other static files
scripts/            content-rules.mjs, check-content.mjs, check-budgets.mjs, lint-source.mjs, make-og.mjs
tests/unit/         vitest specs
tests/e2e/          Playwright specs (support.ts, pages.spec.ts, home.spec.ts, hero-live.spec.ts)
docs/               typography.md (the type system), the fact-check of the product sites, operations.md
                    (deploy, rollback, deletion of enquiries, secrets, incidents)
```

## Where the copy lives

All visible text is in `src/content/en/`. Edit the JSON, not the component.

| File | Used by |
| --- | --- |
| `home-v2/meta.json` | Homepage title and description |
| `home-v2/hero.json` | Hero (eyebrow, headline, lead, CTAs, product labels) |
| `home-v2/portfolio.json` | Portfolio heading and intro (the product entries come from `products/`) |
| `home-v2/story.json` | Point of view, philosophy and the closing call to action |
| `home-v2/method.json` | "How we build" stages and capabilities |
| `products/<slug>.json` | One product: name, status, copy, workflows, "Where it stands", CTA, SEO |
| `products-page.json` | The /products index |
| `approach.json`, `company.json`, `contact.json` | The /approach, /company and /contact pages |
| `pages.json` | Legal, privacy, terms and 404 pages; shared identity block; breadcrumb labels |
| `ui.json` | Header navigation, footer, skip link, menu labels |

The brief's draft sentences are kept word for word. `scripts/content-rules.mjs` holds the two approved
exceptions to the copy rules (`BRIEF_EXEMPT_PHRASES`). Nothing else is exempt.

## How to change a product's status

Each product is one file: `src/content/en/products/<slug>.json`. `src/lib/products.ts` validates it when
the build starts, and a bad combination stops the build with the file name in the message.

- `status`: `live`, `available`, `in-development` or `private-preview`. `live` and `available` are on sale
  (both need `externalUrl` and `detail.applicationCategory`).
- `statusLabel`: the words shown next to the status dot (for example "Live product" or "Launching soon").
- `externalUrl`: the product's own https site. Required for `live`. Optional for `in-development`
  (Sonobolt has its site up while ordering is closed).
- `detail.applicationCategory`: required for `live` (it feeds the SoftwareApplication JSON-LD).
- `detail.whereItStands`: the status note on the product page.

Current state (2026-12-03, owner decision): QuotesDone is `live`. MubinFlow is `available`, labelled
"Available", with the line "Delivered customised for each client", and links to mubinflow.ae. Sonobolt is
`in-development`, labelled "Launching soon". MubinFlow is never described as in development.

## The launch switch

`INDEXING_ENABLED` in `src/lib/site.ts` is `false` for the preview. While it is false every page is
`noindex` and `robots.txt` disallows everything. Set it to `true` only at launch, after the items below.

`SITE_ORIGIN` in the same file is the canonical origin: `https://quotesdone-technologies.ae`, the main
address of the company's sites (ledger #183). The `.com` domain redirects to it. Canonical URLs, sitemap,
Open Graph image URL and JSON-LD all use it.

## The contact form

The form posts to `/api/contact`, a Pages Function (`functions/api/contact.ts`). The function checks the
request (same-site origin, consent, field rules, a honeypot) and forwards the enquiry to the sender Worker
`qdt-contact` (`workers/contact-sender/`) through the service binding `CONTACT_SENDER`. The Worker sends
one e-mail with Cloudflare Email Routing's `send_email` binding and never retries a send.

- Worker bindings: `EMAIL` (send_email, restricted to the one verified destination address), `RATE_LIMIT`
  (5 submissions per 60 seconds per connection address), secret `CONTACT_TO` (the inbox, set with
  `wrangler secret put`, never in the repo). Invocation logs are off, so the visitor's address is not kept.
- The `EMAIL` restriction to the one verified destination is applied at deploy time by the lead, through the
  Cloudflare API, because the address cannot be written in the repo. It must be re-applied at every sender
  upload: a new upload that omits it leaves the binding unrestricted. Check it after each upload.
- Email Routing is enabled on `quotesdone-technologies.com`; the sender address is
  `contact@quotesdone-technologies.com`.
- Timeouts: Worker send 20 s, Function forward 25 s, rate limiter 2 s, browser 30 s. A timed-out send is
  reported as "may have been sent" and is not repeated.
- Deploy order: the Pages site first (with its Functions bundle), then the sender Worker. A deployment must
  send `artefacts/functions/_worker.bundle`, `_routes.json` and `functions-filepath-routing-config.json`
  (`npm run build:functions` writes them).
- Without JavaScript the same post answers 303 to `/contact/sent/`, `/contact/not-sent/`,
  `/contact/check-form/` or `/contact/maybe-sent/` (all noindex).
- The topic list includes "Privacy request"; the privacy notice tells people to choose it for a request.
- Deployment, rollback, the 12-month deletion of enquiries, the secrets register and the steps for a form
  that stops delivering are in [docs/operations.md](docs/operations.md).

No address, account identifier or secret value belongs in this repository. Contact details on pages are
the company's public address and the form only.

## Before launch (blocking)

1. Legal review of `/privacy` and `/terms`. Both now carry complete text (adapted from the MubinFlow notice and
   terms, checked against this site's facts), but no lawyer has read them. `/legal` still carries its
   `LAWYER-WRITTEN TEXT REQUIRED` note. Re-check the privacy text against the final hosting and any analytics
   decision.
2. Company email and phone (not published yet; the brief marks them [OWNER TO CONFIRM]).
3. Licence wording: quotesdone.com and sonobolt.com print the same licence number under different licence
   names. Use one wording on every site after checking the trade licence.
4. The real domain: set `SITE_ORIGIN`, then `INDEXING_ENABLED = true`, then rebuild.
5. The trademark clearance of the logo (`brand/clearance/`, not done by us).

## How the page works

- Everything is static HTML. `Base.astro` loads the shared CSS once and one small boot script
  (`src/lib/boot.ts`): it adds the `js` class, starts the GSAP clock and runs the line reveals unless
  the reader asks for reduced motion.
- The hero (`src/hero/mount.ts`) shows its poster at once, then loads three.js after the first paint and
  animates the path from complexity to the three product labels. With reduced motion, JavaScript off, or
  no WebGL, the poster and labels stay as the finished composition.
- Product visuals are inline SVG with their own scroll-triggered drawing. They are decorative
  (`aria-hidden`), and the words beside them carry the meaning.
- Navigation below 60rem is a sheet behind the Menu button: focus moves into it, is kept inside it, and
  returns to the button on Escape or on a link click.

## Phone and desktop

The layout is written mobile-first and checked at 320, 390, 768, 1280, 1440 and 1920 px wide (the e2e
suite checks for horizontal scroll at each width). The visual pass that produced the review screenshots
is not committed (`tests/artifacts/` is git-ignored); rerun a capture to review again.

## Known limits

- The hero's WebGL animation was timed only under software rendering in headless Chromium. Its real frame
  rate on a physical iPhone 13 and on a desktop GPU is not measured here.
- Headless timings make the hero take several seconds to resolve; a real device resolves it faster.
- The Arabic version (`dir="rtl"` support is in place) is not built. Only English pages exist.
- No analytics and no cookies are used. Hosting logs are the host's own.
