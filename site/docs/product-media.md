# Product media

Real screenshots of the live product sites, used on the corporate website in the
`<ProductShot>` component (Master Brief 3.6: "real screenshots ... once checked and approved").

**Owner approval required before launch.** Master Brief 3.6 requires the owner to approve the
screenshots. Until they are approved, the preview must not be published or indexed. Every
capture below is listed in `src/assets/products/captures.json` with its source URL and date, so
the approval can be checked against an exact file.

## What was captured

| Product | View | Source (public page) | Viewport | Device scale | File |
|---|---|---|---|---|---|
| QuotesDone | hero | https://quotesdone.com/ (top of page, after the cookie notice is dismissed) | 1440 x 900 | 2x | `quotesdone/hero.png` |
| QuotesDone | detail | https://quotesdone.com/ scrolled to the "How it works" section (`#how`) | 1440 x 900 | 2x | `quotesdone/detail.png` |
| QuotesDone | phone | https://quotesdone.com/ (top of page) | 390 x 844 | 3x | `quotesdone/phone.png` |
| Sonobolt | hero | https://sonobolt.com/ (top of page, after the intro is skipped) | 1440 x 900 | 2x | `sonobolt/hero.png` |
| Sonobolt | detail | https://sonobolt.com/pricing/ scrolled to "What's included" | 1440 x 900 | 2x | `sonobolt/detail.png` |
| Sonobolt | phone | https://sonobolt.com/ (top of page, after the intro is skipped) | 390 x 844 | 3x | `sonobolt/phone.png` |

All captures were taken on **2026-12-03**. Each frame was checked by eye after capture: no blank,
mid-animation, loading or text-cutting frames remain.

Notes on the choices:

- **QuotesDone detail** is the live "How it works" block, not the request form, so the page shows
  the three-step flow and a sample comparison. The "Sample" label on that card is part of the live
  page.
- **Sonobolt detail** is the pricing page, not the home page. On desktop the home page's "How it
  works" anchor (`#how`) is `display: none`, so it has no visible desktop section to capture. The
  pricing page's "What's included" and "How the price is worked out" blocks show what one mix
  contains and how its price is calculated, which is the closest real view of how a mix is made.
- The Sonobolt live home page shows "Under development" and "Sonobolt Mix: Available" in the hero.
  The captures show that text as it is on the live site. The hub's status labels are set in the
  content files, not by these images.
- Nothing was logged into or submitted. `app.sonobolt.com` is blocked at the network layer during
  capture and is never navigated to. The only clicks made are the "Got it" (cookie notice) and
  "Skip intro" buttons.

## Where the files are

- `src/assets/products/<product>/<view>.png`: the PNG sources (committed; Astro generates the
  optimised AVIF and WebP variants at build time).
- `src/assets/products/captures.json`: provenance for each file (source URL, capture date,
  viewport, device scale factor, file size).
- `src/lib/product-media.ts`: the typed manifest: alt text, the Astro import, the frame, and the
  provenance fields. `tests/unit/product-media.test.ts` checks that the manifest and
  `captures.json` agree, that each PNG has the expected pixel size, and that no source is outside
  the allowlist.
- `src/components/media/ProductShot.astro`: the component. Usage:

  ```astro
  <ProductShot product="sonobolt" view="hero" eager />
  <ProductShot product="quotesdone" view="phone" />
  ```

  Desktop views sit in a browser frame; the phone view sits in a phone bezel. Images are lazy by
  default; pass `eager` only for the one image above the fold.
- `src/pages/debug/v3-media.astro`: review page showing all six shots on Carbon and Alloy. It is
  `noindex` and not in the sitemap.

## Reveal (optional, `reveal` prop)

`<ProductShot ... reveal />` plays a one-time WebGL wipe of the screenshot when it nears the
viewport: a left-to-right sweep with a slight diagonal and a small displacement at the edge,
0.9 s, triggered by a GSAP ScrollTrigger (`top 85%`, once). It is hand-written GLSL (WebGL 1), with
no design plugins and no three.js.

- **Base image:** the `<picture>` is always there. No JS, reduced motion, or no WebGL keeps the
  plain image, and the page never changes shape.
- **Lazy:** `reveal/watch.ts` is the only code on the page's critical path (a few lines). It
  marks each shot `data-reveal-pending` and loads `reveal/mount.ts` (GSAP, WebGL) only when a
  shot is within 240 px of the viewport.
- **No layout shift:** the canvas is absolutely positioned over the picture's box. It is removed
  when the wipe ends, leaving the same pixels.
- **Failure:** any error releases the pending state, so an image is never left hidden.
- **Files:** `reveal/logic.ts` (pure decisions and wipe geometry, unit tested in
  `tests/unit/product-reveal.test.ts`), `reveal/shader.ts` (GLSL), `reveal/mount.ts` (DOM, WebGL,
  GSAP), `reveal/watch.ts` (observer).

Checked in headless Chromium: the WebGL path plays and removes its canvas; the no-WebGL and
reduced-motion paths show the plain picture with no canvas; the media box keeps the same height in
all three. The wipe frames were checked in a standalone harness at progress 0, 0.25, 0.5, 0.75 and
1 (empty, partial sweep, full image). Real GPU and iPhone Safari timing are not yet checked.

## Image sizes

The PNG sources are large (about 12 MB in total, mostly the Sonobolt desktop captures). They are
not sent to visitors: the build generates AVIF and WebP variants at 640 to 1920 px wide for
desktop views and 360 to 720 px wide for the phone view. Image weight does not count toward
`check-budgets`, which measures HTML, CSS and JavaScript only.

## How to re-run the capture

From `site/`, with dependencies installed (`npm ci`):

```sh
node scripts/capture-product-media.mjs            # both products
node scripts/capture-product-media.mjs sonobolt   # one product
```

The script uses the project-pinned `@playwright/test` and its Chromium. It:

- loads only the public pages listed in `TARGETS` and fails if any navigation leaves the allowlist
  (`quotesdone.com`, `sonobolt.com`);
- aborts every request to `app.sonobolt.com`;
- clicks only the "Got it" and "Skip intro" controls;
- disables motion at capture time (`reducedMotion: 'reduce'`, `animations: 'disabled'`);
- fails any capture smaller than 40 KB, which catches blank frames.

After re-running, update the `captured on` date and any changed alt text in
`src/lib/product-media.ts`, then run the tests. The test suite fails if the manifest and
`captures.json` disagree.

## Before launch

- Owner approves each screenshot (Master Brief 3.6). Record the approval and the date here.
- Re-capture if either live site changes its layout or copy. Alt text must still describe what is
  on screen, and no capture may imply a feature that is not live.
- Sonobolt's live status ("Under development", "Available") and the hub's status label
  ("Launching soon") must agree before launch. This is an owner decision.

Owner approval: **pending**.
