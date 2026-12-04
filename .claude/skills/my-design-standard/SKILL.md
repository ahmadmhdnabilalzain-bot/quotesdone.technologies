---
name: "my-design-standard"
description: "Owner's standard for top-tier corporate and product design (Apple, Stripe, Linear, Vercel, Tesla, NVIDIA level), never generic or AI-looking: concrete type, spacing, colour, radius and motion numbers, the tells to ban, rules for dense B2B app screens, and the evidence gate. Use whenever designing or reviewing any website, landing page, app UI, dashboard, email or marketing graphic. Read with my-ux-laws."
---

# My design standard: above average, never AI-looking

The owner builds corporate and B2B products and holds them to the level of Apple, Stripe, Linear, Vercel, Tesla and NVIDIA. "Simple" and "standard" are failures. Apply this on every interface, silently, and mention only what changes a decision. Accessibility, the platform's official guidelines and the project's own design system outrank any single number here.

These numbers are measured from third-party extractions of those sites (2026), not official specs. Treat them as a direction to hit, not law; a project's own design system wins. Study these sites, never copy them: no real logos, product photos, trademarked names, proprietary fonts or whole layouts.

## Before you design: name the benchmark
Every time, first ask: how would the best company in the world at this exact thing do it? Pick one reference brand (below) or the strongest one in the category, state why it fits this product, and design to its bar. If what you are about to produce would not survive a side-by-side with that reference, it is not done.

## The eleven rules the top tier share
1. **One type family**, used as a display cut plus a text cut. A mono face only for code, eyebrows or numeric labels. Never mix three families.
2. **Display type 40-80px on desktop**, line-height 1.0-1.1. Not the 56-96px the AI look reaches for.
3. **Tight negative tracking on display type** (roughly -1 to -3px at 48-80px). Body stays at normal tracking.
4. **Body 15-17px at line-height 1.4-1.5.** Never a 16px default with no line-height set.
5. **At most two or three weights**, and display weight stays at 600 or below (600 reads as premium; 700-800 reads as a template).
6. **Exactly one chromatic accent**, reserved for actions. A gradient appears only as one brand object at hero scale, never on buttons and text at once.
7. **Limit filled CTAs to one or two per view.** Everything else is a link or an outline.
8. **Text is never pure #000**; use an off-black (#1d1d1f, #171717, #0d253d). Separate sections by changing surface colour (light / near-black / light), not by divider lines.
9. **4px or 8px spacing base.** Section padding 64-96px on marketing pages; card interiors 24-32px. Large gaps between sections, tight interiors.
10. **Max content width ~1200-1440px**; text columns narrower (~980px).
11. **One small radius per element type** (2-8px, or a pill), never a mix on one screen. Shadows near-absent or very faint; use surface-colour steps and 1px hairlines instead of drop shadows.

Plus: **the product is the imagery** (real screenshots, renders or photos, re-cropped per breakpoint), and **motion is short and uniform** (one duration ~0.2-0.33s, one easing, transform and opacity only, honour `prefers-reduced-motion`).

## Ban these tells of AI-generated or template UI
1. Purple-to-blue gradient on the hero, buttons and text together.
2. More than one accent, or an accent used for decoration.
3. Three identical icon-title-blurb cards as the main proof.
4. Default 16px Inter with no tracking change on headlines.
5. Uniform 12-16px radius plus a heavy drop shadow on every card.
6. Emoji or generic icon sets standing in for real product imagery.
7. Glow or glassmorphism with no reason (not over a photo).
8. More than two filled CTAs in one view.
9. Filler copy: "Unlock the power of", "Seamless", "Revolutionize", "Elevate".
10. Stock-photo people and invented logo strips or metrics instead of real UI.

## Dense B2B app screens (dashboards, tables, forms)
- Tabular figures (`font-variant-numeric: tabular-nums`) on every number; right-align numeric columns.
- Tighter than marketing: 32-48px section padding, 13-15px body.
- Separate rows and panels with hairlines and surface steps, not shadows.
- Colour carries status only; build hierarchy from weight and size.
- One radius for inputs and buttons (6-8px).
- Design empty, loading, error and success states explicitly; never ship only the happy path.
- Contrast at least 4.5:1 for text, 3:1 for component boundaries and states; touch targets at least 44px, pointer targets at least 24px (WCAG 2.2 AA).

## Choose a direction, do not blend
Pick one reference signature per project and commit to it, rather than averaging them into mush:
- **Apple:** full-bleed tiles alternating light and near-black, product render centred, generous space.
- **Stripe:** one hero gradient mesh, thin tight type, tabular money figures, navy product mockups.
- **Linear:** dark only, four surface steps plus hairlines doing the work of shadows, one lavender accent, dense real screenshots.
- **Vercel:** stark greyscale, Geist plus Geist Mono eyebrows, sentence-case headlines ending in a period, stacked hairline shadows.
- **Tesla:** one full-height photo per message, at most two 4px CTAs, no borders, shadows or gradients.
- **NVIDIA:** engineering-document grid, 2px radius on everything, black framing white content.

## Evidence gate (run before any UI is called done)
1. Measure computed styles against the tokens: families, display px, body px, line-height, tracking, radius, accent count.
2. Core Web Vitals at p75: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
3. WCAG 2.2 AA pass, automated plus manual: contrast, a visible focus indicator not hidden by sticky bars, reflow at 320px.
4. Screenshots at 375, 768, 1280 and 1440px: no horizontal scroll, crops re-art-directed, at most two filled CTAs per view.
5. Squint test and a side-by-side with the chosen reference brand at the same viewport.
6. Walk the ban list item by item; confirm `prefers-reduced-motion` is honoured.

Tools when installed: impeccable to build, dembrandt for tokens and extracting a live site's measurements, the DESIGN.md references in `~/.claude/vendor/VoltAgent__awesome-design-md` to study (never copy), web-quality-skills / web-vitals for the Core Web Vitals and axe checks, unslop to strip the AI look from what was built. Run the rendered page through the evidence gate with a real browser, not by eye alone.
