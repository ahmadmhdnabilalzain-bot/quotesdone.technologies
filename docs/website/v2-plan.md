# Website v2: plan and worker contract (2026-12-02)

Spec = `docs/website/MASTER_BRIEF.md` (read the sections named in your task). The owner called the
day-1 build "trash": do NOT reuse the old home components (`Hero.astro`, `Statements.astro`,
`ProductIndex.astro`, `Closing.astro`, `components/home/*Section.astro`), the old copy JSON, or
`src/three/**`. They get deleted in the integration pass. Do not edit or delete them yourself.

## Kept foundation (use it, do not redesign it)
- Astro 7 static site in `site/`. `layouts/Base.astro` (head, header, main, footer), `layouts/Inner.astro`.
- `src/styles/tokens.css`: ALL colours, spacing (`--s-*`), type sizes (`--t-*`), fonts, easings.
  Never hard-code a colour or font. Palette: Carbon `--carbon` (dark ground), Alloy `--alloy`
  (light), Rhodamine `--signal` (the ONE accent: thin lines, small marks, focus/hover; never body
  text, never large fills), Mist `--fg-muted`. `data-surface="alloy"` on a block flips it to the light theme.
- `src/styles/base.css`: `.frame` (page container), `.type-hero/.type-display/.type-title/.type-heading/.type-lead/.type-body/.type-small/.type-meta/.type-mono`, `.muted`, `.visually-hidden`.
- Logo: `src/assets/logo/*.svg` only, via `inlineSvg` (see `components/Header.astro`). Never redraw or recolour.
- Motion: gsap 3.15 (`gsap`, `gsap/ScrollTrigger`) is installed and the page clock is already
  started by `lib/boot.ts`. `data-reveal="line"` on a heading gives a line reveal for free.

## Hard rules (the build's lint fails otherwise)
1. CSS logical properties only: `margin-inline-start`, `inset-inline-end`, `padding-block`, `text-align: start`. Never `left/right/margin-left/...`.
2. Never call `requestAnimationFrame`. Use `gsap.ticker.add(fn)` or gsap tweens/ScrollTrigger.
3. Copy: British English, sentence case, NO em dashes (use a full stop or comma), no "!" and none of:
   revolutionary, cutting-edge, seamless, unlock, empower, leverage, elevate, transform*, magic, journey,
   effortless, perfect, ideal, world-class, innovative, solution(s), best, leading, compliant, certified, "AI".
   Use the brief's draft copy; where it has an em dash, re-punctuate. Never invent facts, numbers,
   clients, emails, phones, addresses. Company name is written **QuotesDone Technologies** (as in
   the logo and `lib/site.ts` `COMPANY.name`); legal form "Sole Establishment", never "L.L.C.".
4. All text is in the HTML and readable with JS off. JS only enhances. Wrap every animation in
   `if (!matchMedia('(prefers-reduced-motion: reduce)').matches)`; the reduced/no-JS state must be the finished, fully visible composition.
5. Nothing hover-only. Every link/button real. Visible focus (base.css provides `:focus-visible`).
6. Decorative SVG/canvas: `aria-hidden="true"`. One `<h1>` per page; sections use `<h2>`.
7. Mobile is designed, not squeezed: write mobile-first CSS, then `@media (min-width: 48rem)` and `(min-width: 72rem)`. Must hold at 320px wide: no horizontal scroll.
8. No rounded "glass cards", no gradients-as-decoration, no neon. Thin 1px rules (`var(--rule)`), a 12-column grid, generous space, large type. Corner radius: 0 to 2px.
9. You work in YOUR OWN cloud session on a fresh clone. Run `cd site && npm ci` first. Edit only the
   files in your ownership list and never `package.json`. When done, `git add` ONLY your own files,
   commit with a clear message and `git push` to the branch your session was given (never to any
   other branch, never force-push). Other workers build the other parts at the same time on their
   own branches, so files named in the plan that are not yours (e.g. `ui.css`, the visuals,
   the new `products.ts`) will NOT exist in your clone: code against the contract below. For your
   own previews you may add a temporary stand-in under `src/pages/debug/` or inside your debug
   page only (never create another worker's file), and say so in your report.
10. The brief's own draft copy wins over the banned-word list (e.g. "the best software is not the
   software with the most buttons" stays). The list applies to copy YOU write.

## Shared UI classes (defined in `src/styles/ui.css` by the foundation task; everyone may USE them)
- `.section` vertical padding of a page section (`padding-block: var(--section-gap)`); add `.section--tight` for half.
- `.grid12` 12-column grid (`display:grid; grid-template-columns: repeat(12, minmax(0,1fr)); column-gap: var(--gutter)`); 4 columns below 48rem (children default to full width on mobile; set `grid-column` yourself at breakpoints).
- `.eyebrow` small mono uppercase label (the only all-caps element), e.g. `THE PORTFOLIO`.
- `.btn` + `.btn--primary` (Alloy fill, Carbon text; on alloy surface inverted) / `.btn--ghost` (1px outline). `<a class="btn btn--primary">`.
- `.link-arrow` text link followed by an arrow that nudges on hover; add `.link-arrow--out` for external links (arrow becomes a north-east arrow).
- `.status` small mono status label with a 6px dot: `<span class="status" data-state="live">Live</span>`; states `live` (accent dot) and `in-development` (hollow dot). Meaning is in the text, not the colour.
- `.rule-top` 1px top border in `var(--rule)`.

## Product data contract (`src/lib/products.ts`, implemented by the products task)
```ts
export type ProductStatus = 'live' | 'private-preview' | 'in-development';
export interface PortfolioProduct {
  slug: 'sonobolt' | 'quotesdone' | 'mubinflow';
  name: string;            // "Sonobolt"
  category: string;        // "Music technology"
  status: ProductStatus;
  statusLabel: string;     // "Live product" | "In development"
  headline: string;        // portfolio headline, e.g. "Your music. One continuous set."
  shortDescription: string;
  corporatePath: string;   // "/products/sonobolt"
  externalUrl?: string;    // "https://sonobolt.com" (none for MubinFlow)
  primaryActionLabel: string; // "Explore Sonobolt"
  primaryActionHref: string;  // externalUrl for live products, corporatePath for MubinFlow
  detail: { ... }          // owned by the products task
}
export const products: PortfolioProduct[]; // order: sonobolt, quotesdone, mubinflow
export function getProduct(slug: string): PortfolioProduct;
```
## Product visuals contract (`src/components/visuals/`, implemented by the portfolio task; no props)
`SonoboltVisual.astro` (audio timeline / waveform), `QuotesDoneVisual.astro` (request -> anonymous
quotes -> comparison -> one revealed), `MubinFlowVisual.astro` (abstract connected linework, NOT a
fake app screen). Each is a self-contained responsive inline-SVG figure, `aria-hidden`, that fills
its container width, with its own scroll-triggered draw-in.

## How each worker verifies (required before reporting)
- Make a preview page `src/pages/debug/v2-<task>.astro` that renders your component(s) inside `Base`.
- Start a dev server: `cd site && npx astro dev --port 4321 > /dev/null 2>&1 &` (run in background), then screenshot with Playwright (already installed: `require('playwright')`, `chromium.launch()`), at 1440x900 and 390x844, full page, saved to `site/tests/artifacts/v2/<task>-<w>.png`. LOOK at the screenshots (Read tool) and fix what looks wrong: overlap, overflow, cramped text, tiny type, invisible elements. Also check 320px width for horizontal scroll. Kill your dev server when done.
- Run `cd site && node scripts/lint-source.mjs` and fix violations in your files.
- Do not run `npm run test:e2e` (old specs are obsolete). `npm run build` is allowed but old pages may fail it; your own pages must compile in dev.
- Final report (short): files created/changed, what you verified, anything unfinished or uncertain. Be honest; unverified items must be listed as unverified.
