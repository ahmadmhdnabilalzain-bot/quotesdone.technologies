# Quality report: dead code and duplicates (2026-12-03)

Scope: `site/`, branch `claude/v4-quality-tooling`. This worker changed no file under
`src/components`, `src/hero`, `src/styles`, `src/pages`, `src/content`, `src/motion` or `public`.
Every item below is a decision for the lead; nothing in those folders was edited.

## How the gates work

| Script | Tool | Pass rule | Baseline today |
| --- | --- | --- | --- |
| `npm run check:dead` | knip 6.50.0 via `scripts/check-dead.mjs` | Fails only on a finding not listed in `quality-baseline.json`. A listed finding that disappears is reported as stale, so the list can only shrink. | 25 accepted findings, 0 new |
| `npm run check:dupes` | jscpd 5.4.3 (`.jscpd.json`) | Fails when duplicated lines exceed 2% of the scanned lines. Scans `src`, `scripts`, `tests`; formats: astro, css, javascript, typescript, markup. Min 5 lines and 50 tokens. | 26 clones, 207 duplicated lines, 1.82% |

Both are verified to fail on a regression (a removed baseline entry makes `check:dead` exit 1;
`jscpd --threshold 1` makes `check:dupes` exit 1). Neither is wired into a CI file (by instruction).

Both are in the gate list of `site/README.md`. Config: `knip.json`, `.jscpd.json`,
`quality-baseline.json`.

## Changes made to package and scripts (this worker)

- **Added** devDependencies pinned exactly: `knip@6.50.0`, `jscpd@5.4.3`.
- **Added** `sharp@0.35.5` as an exact devDependency. `scripts/capture-hero-posters.mjs` imported
  `sharp` without declaring it; it resolved only because Astro installs it. The version is the one Astro
  already resolves, so nothing new is downloaded.
- **Changed** `scripts/capture-hero-posters.mjs` to import `chromium` from `@playwright/test` instead of
  `playwright`, the same way `capture-product-media.mjs` already does. `playwright` was also undeclared.
- **Removed** no dependencies. No dependency was proven unused (see below).

## Unused files

| File | Verdict | Reason |
| --- | --- | --- |
| `tests/unit/helpers/svg-path.ts` (`parsePathsForTest`) | Safe to remove | Nothing imports it; its header says it is test-only, but no test uses it. |

## Unused dependencies

None after the fixes above. Two packages look unused to knip but are not:

- `@fontsource-variable/archivo`, `@fontsource/fragment-mono`: read by `scripts/fonts/build_fonts.py`
  through `require()` from `node_modules`. knip cannot see Python, so both are listed under
  `ignoreDependencies` in `knip.json`. Removing them breaks the font rebuild.
- `jscpd`: unused until `check:dupes` was added; now used.

## Unused exports and types

Verified by grep across `src`, `scripts` and `tests`. "Used inside the file" means the code is
used there and only the `export` keyword is unnecessary.

| Location | Name | Evidence | Verdict and reason |
| --- | --- | --- | --- |
| `scripts/content-rules.mjs:5` | `CONTENT_RULES` | Used only at line 39 | Safe to remove the export: used inside its own file. |
| `scripts/content-rules.mjs:29` | `BRIEF_EXEMPT_PHRASES` | Used only at line 37 | Safe to remove the export: same reason. |
| `src/lib/budgets.ts:24` | `GPU_BUDGETS` | No reader anywhere | **Needs lead decision.** A budget nothing checks. Either wire it into a check or delete it. |
| `src/lib/budgets.ts:31` | `FRAME_BUDGET_MS` | No reader anywhere | **Needs lead decision.** Same. `check-budgets.mjs` checks transfer sizes only, so the 3D frame budget is not gated. |
| `src/hero/layout.ts:37` | `clamp01` | Used inside the file | Needs lead decision (hero folder): drop the export. |
| `src/hero/layout.ts:40` | `smoothstep` | Used inside the file | Needs lead decision (hero folder): drop the export. |
| `src/hero/layout.ts:45` | `easeOutQuart` | Used inside the file | Needs lead decision (hero folder): drop the export. |
| `src/hero/layout.ts:50` | `mulberry32` | Used at line 94; copied in `SonoboltVisual.astro:14-23` | Needs lead decision: export it and import it in the visual, instead of the copy. |
| `src/hero/scene.ts:52-54` | `CARBON_HEX`, `ALLOY_HEX`, `RHODAMINE_HEX` | Used inside the file | Needs lead decision (hero folder): drop the exports. |
| `src/motion/ui-motion.ts:21` | `initLineReveals` | Called at line 56 | Needs lead decision (motion folder): drop the export. |
| `src/motion/ui-motion.ts:48` | `initPageTransitions` | Called at line 55 | Needs lead decision (motion folder): drop the export. |
| `src/components/media/reveal/mount.ts:23` | `releaseShot` | Used at lines 114-147 | Needs lead decision (components folder): drop the export. |
| `src/lib/log.ts:34` | `setVerbose` | No caller | **Needs lead decision, and a bug.** The file header and the doc comment say boot calls it from the `?debug` flag. `boot.ts` never does, so verbose logging cannot be switched on. Wire it or delete it. |
| `src/lib/log.ts:39` | `setSink` | No caller | Needs lead decision: delete unless a test is planned. |
| `src/lib/log.ts:43` | `logHistory` | No caller | Needs lead decision: the header describes a HUD that does not exist. |
| `src/lib/log.ts:47` | `lastError` | No caller | Needs lead decision: same HUD reason. |

Unused exported types:

| Location | Name | Evidence | Verdict and reason |
| --- | --- | --- | --- |
| `src/hero/layout.ts:9` | `HeroFrame` | Used at line 115 | Needs lead decision (hero folder): drop the export. |
| `src/lib/log.ts:6`, `:8` | `LogLevel`, `LogEntry` | Used inside the file | Needs lead decision: they go with the `log.ts` decision above. |
| `src/lib/contact-form.ts:16` | `ContactTopic` | Used at lines 54, 142 | Safe to remove the export. |
| `src/lib/product-media.ts:27` | `ShotFrame` | Used at line 33 | Safe to remove the export. |
| `src/lib/products.ts:22` | `ProductDetail` | Used at lines 54, 143 | Safe to remove the export. |

Note: the three capture scripts (`scripts/capture-hero-posters.mjs`, `scripts/capture-product-media.mjs`)
have no npm script. They are run by hand, so they are declared as knip entry points, not dead files.

## Duplicated blocks (jscpd, 26 clones)

Verdict key: **safe** = small, shared, outside the lead's folders; **lead** = in a folder the lead is editing.

| # | Format | Lines | Location A | Location B | Verdict and reason |
| --- | --- | --- | --- | --- | --- |
| 1 | javascript | 6 | `scripts/check-budgets.mjs:11-16` | `scripts/check-content.mjs:6-11` | Safe: the same dist-path preamble. Move it to one helper in `scripts/`. |
| 2 | typescript | 10 | `src/components/visuals/SonoboltVisual.astro:14-23` | `src/hero/layout.ts:50-59` | Lead: the `mulberry32` copy (see table above). |
| 3 | typescript | 10 | `src/motion/reveal.ts:32-41` | `src/motion/ui-motion.ts:34-42` | Lead: two active line-reveal systems (`reveal.ts` runs from `boot.ts`; `ui-motion.ts` runs from `Header.astro`). Decide which one stays. |
| 4 | typescript | 7 | `src/pages/products/[slug].astro:34-40` | `src/pages/products/mubinflow.astro:17-23` | Lead: the breadcrumb and trail builder. Move it to `src/lib`. |
| 5 | html | 7 | `src/pages/legal.astro:10-16` | `src/pages/privacy.astro:9-15` | Lead: repeated page head markup. |
| 6 | html | 15 | `src/pages/privacy.astro:1-15` | `src/pages/terms.astro:1-15` | Lead: repeated page structure. |
| 7 | html | 11 | `src/pages/products/[slug].astro:55-65` | `src/pages/products/mubinflow.astro:26-37` | Lead: repeated product detail markup. |
| 8 | css | 10 | `src/components/home/Capabilities.astro:34-43` | `src/components/home/HowWeBuild.astro:44-53` | Lead: shared rule set. Move to `ui.css`. |
| 9 | css | 8 | `src/components/product/ProductHead.astro:64-71` | `src/components/product/ProductSteps.astro:35-42` | Lead: shared rule set. |
| 10 | css | 8 | `src/components/product/ProductSteps.astro:47-54` | `src/pages/approach.astro:59-60` | Lead: shared rule set. |
| 11 | css | 7 | `src/components/product/tile-fallback.css:12-18` | `src/styles/tokens.css:180-186` | Lead: tokens duplicated in component CSS. |
| 12 | css | 6 | `src/components/product/tile-fallback.css:13-18` | `src/styles/tokens.css:19-24` | Lead: as 11. |
| 13 | css | 6 | `src/components/product/tile-fallback.css:13-18` | `src/styles/tokens.css:194-199` | Lead: as 11. |
| 14 | css | 6 | `src/components/product/tile-fallback.css:23-28` | `src/styles/tokens.css:212-217` | Lead: as 11. |
| 15 | css | 11 | `src/components/visuals/MubinFlowVisual.astro:105-115` | `src/components/visuals/QuotesDoneVisual.astro:96-106` | Lead: the three visuals share a stylesheet block. |
| 16 | css | 11 | `src/components/visuals/MubinFlowVisual.astro:105-115` | `src/components/visuals/SonoboltVisual.astro:107-117` | Lead: as 15. |
| 17 | css | 9 | `src/components/visuals/MubinFlowVisual.astro:115-123` | `src/components/visuals/QuotesDoneVisual.astro:106-114` | Lead: as 15. |
| 18 | css | 6 | `src/components/visuals/MubinFlowVisual.astro:118-123` | `src/components/visuals/SonoboltVisual.astro:122-127` | Lead: as 15. |
| 19 | css | 6 | `src/components/visuals/MubinFlowVisual.astro:137-142` | `src/components/visuals/QuotesDoneVisual.astro:132-137` | Lead: as 15. |
| 20 | css | 11 | `src/components/visuals/QuotesDoneVisual.astro:96-106` | `src/components/visuals/SonoboltVisual.astro:107-117` | Lead: as 15. |
| 21 | css | 6 | `src/styles/base.css:240-245` | `src/styles/ui.css:116-121` | Lead: same rule in two sheets. |
| 22 | css | 8 | `src/styles/fonts.css:20-27` | `src/styles/fonts.css:31-39` | Lead: `fonts.css` is generated by `scripts/fonts/build_fonts.py`. Fix the generator, not the file. |
| 23 | css | 6 | `src/styles/fonts.css:59-64` | `src/styles/fonts.css:71-76` | Lead: as 22. |
| 24 | css | 6 | `src/styles/fonts.css:59-64` | `src/styles/fonts.css:84-89` | Lead: as 22. |
| 25 | css | 8 | `src/styles/tokens.css:184-191` | `src/styles/tokens.css:197-204` | Lead: repeated token block. |
| 26 | css | 8 | `src/styles/ui.css:91-98` | `src/styles/ui.css:212-219` | Lead: repeated rule set in one sheet. |

Only item 1 is safe to act on without the lead. Duplicated lines total 207 (1.82%). Most duplicates are
CSS, which jscpd measures in lines rather than tokens.

## Top findings for the lead

1. **Bug: verbose logging cannot be enabled.** `src/lib/log.ts` documents `?debug`, which calls
   `setVerbose`, but nothing calls it. Debug output is unreachable.
2. **Unenforced frame and GPU budgets.** `GPU_BUDGETS` and `FRAME_BUDGET_MS` are defined and never read.
   `check-budgets` gates transfer sizes only (HTML, CSS, JS before 3D, 3D runtime download). Frame time
   and GPU cost are not gated anywhere.
6. **Debug preview pages ship in the build.** `npm run build` writes `/debug/v3-foundation`,
   `/debug/v3-home`, `/debug/v3-inner` and `/debug/v3-media` (`src/pages/debug/`). They are `noindex`,
   but any deployment serves them publicly. Remove them, or keep them out of the build, before any preview
   link is shared. Not changed here: the folder is the lead's.
3. **Two line-reveal systems.** `reveal.ts` and `ui-motion.ts` both reveal text by line, and both run.
4. **Copy of `mulberry32`** in `SonoboltVisual.astro`, next to the exported original in `layout.ts`.
5. **Unused test helper** `tests/unit/helpers/svg-path.ts`. Safe to remove.

## Not done

- No source file in a hard-limit folder was changed, and no "safe to remove" item was removed. This is
  a report; removing items is the lead's decision, after which the matching `quality-baseline.json`
  entries must be deleted.
- knip reports no unused `.astro` components. This is not a proof they are all used; knip's Astro
  plugin reads imports from `.astro` files, and its JSON output was checked against grep for each item.
