# v3 design round (2026-12-03): redo the look with the owner's skills

Owner verdict on v2: "trash, nowhere near what I want; the skills were not used."
v2 stays only as the skeleton: routes, copy JSON, data in `src/lib`, tests, SEO. The LOOK is redone.

## Owner update (2026-12-03, ledger #57): no design plugins; hand-build everything
Do NOT invoke the design plugins (frontend-design, vectorlab-ux-skills, design, audit-suite, copywriting-kit).
Everything is custom code written from scratch: GSAP (ScrollTrigger, SplitText, timelines), three.js
(custom geometry, materials, GLSL shaders, post-processing), SVG, CSS, Canvas, and any other web
technology that lifts the result (View Transitions, scroll-driven CSS, WebGL shader transitions).
No templates, no UI kits, no component libraries. The bar: a super-premium site fit for a company
that presents itself as a leader in software.
Still apply: the Master Brief, the owner's own standard in `.claude/skills/my-design-standard` and
`my-ux-laws` (read the files), and the three.js reference skills in `.claude/skills/threejs-*` as
technical documentation for hand-written code. Verify in a real browser with screenshots at
375, 768, 1280, 1440 and look at them yourself.
Craft expected on every page, not only the hero: scroll-choreographed GSAP sequences per tile
(pinned where it serves the story, scrubbed, with SplitText headline reveals), shader-based image
reveals for product screenshots, magnetic/pressed button feedback, smooth page transitions, all with
reduced-motion and no-JS fallbacks, 60fps (transform/opacity/shader only), and the performance budget kept.

## Direction (decided by the lead; do not blend in others)
Benchmark: **Apple product pages** for the portfolio (full-bleed tiles alternating light and
near-black, the product itself centred and large) with **Linear-grade** precision in the details.
What v2 got wrong and v3 must fix:
- Line-drawn diagrams stood in for products. v3: **the product is the imagery**: real screenshots of
  the live sites (QuotesDone, Sonobolt) in a plain browser or phone frame, large, cropped per breakpoint.
  MubinFlow has no approved build: typographic tile + its abstract diagram, labelled "In development".
- Hairline dividers, 01/02/03 markers, all-caps mono eyebrows on every block. v3: sections are
  separated by SURFACE (Carbon #0e1013 / Alloy #eceae4 / one mid step), no divider lines, numbers only
  on the real sequence (Understand, Design and build, Refine), eyebrows only for product category + status.
- Empty voids and tiny body text. v3: body 17px/1.47 desktop (16 on phone), display 40-80px,
  weight <= 600, tracking -0.02em to -0.03em on display, text column <= 980px, content <= 1440px,
  section padding 96px desktop / 64px phone, every viewport-height of scroll shows something worth seeing.
- Faint hero. v3: a real lit 3D object at hero scale (see hero task), not a dot cloud.
- Accent Rhodamine #e3185b only on actions and the single "live" signal. At most two filled buttons per view.
- Motion: one orchestrated hero moment; elsewhere 0.2-0.33s transform/opacity on user action or a
  single reveal per tile. No fade-up on every block. `prefers-reduced-motion` honoured.
- One radius: 6px controls, 12px media frames. No drop shadows; surface steps instead.

## Contracts between parallel workers
- Tokens/classes (foundation owns `site/src/styles/tokens.css`, `ui.css`, Header, Footer):
  `.tile` (full-bleed section, padding-block var(--tile-pad)), `data-surface="carbon|alloy|slate"`,
  `.tile__inner` (max 1440, inline padding), `.display` / `.headline` / `.body-lg` type classes,
  `.btn--primary` `.btn--ghost` `.link-arrow` `.status[data-state]` keep their names.
  Other workers use these names and may keep a local fallback in their own `<style>` until merge.
- Product media (media worker owns `site/src/assets/products/**`, `site/src/components/media/**`,
  `site/src/lib/product-media.ts`): `<ProductShot product="sonobolt|quotesdone" view="hero|detail|phone" />`
  renders an optimised `<picture>` (astro:assets, AVIF+WebP, width/height set, lazy unless `eager`),
  inside `.shot--browser` or `.shot--phone` frame. Other workers import it by that path and API.
- Rules that still stand: `docs/website/v2-plan.md` hard rules (logical CSS properties, no
  requestAnimationFrame outside loop.ts, British English, no invented facts, Sonobolt = "Launching soon",
  MubinFlow = "In development", never link app.sonobolt.com, never print "L.L.C.").
- Work only in your own files, on your own branch; `cd site && npm ci`; before pushing run
  `npm run lint && npx astro check && npx vitest run && npm run build && npm run check`.
  Commit and push to your branch only; no pull request.
