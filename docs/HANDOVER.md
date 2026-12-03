# Handover

Resume point for any account/session. Update at every milestone; newest checkpoint on top.

## START HERE (2026-12-03, 08:35Z; ledger at #189)
- LATER (ledger #191 to #198): MubinFlow preview is at 07977a1 (deployment 57541b23), phone-panel defect fixed and checked live; QuotesDone all-pages waits for W1 (Compare quotes card), then the owner local-session step for the Arabic lists, then combine branches. Tasjeel: no lock or DNSSEC for `.ae` (#196); owner to turn on two-step login and add the organisation name. New skill `my-launch-checklist` (207 items): run it with an independent agent before any site goes live, MubinFlow first.
- NEWEST (read first; lines below are older where they differ): `.ae` is the main address of every site, `.com` redirects (#183). MubinFlow preview is at 0f599f2 (deployment 92bd2fba) with consent box, privacy and terms reviewed against the law's English text (#184), 404 pages, HSTS, security.txt, origin check; sender Worker restricted to one recipient, invocation logs off; deploy Pages first, then the sender (#189). Open on MubinFlow: Arabic fixes round then redeploy; go-live needs the owner's word (launch.json, attach `mubinflow.ae`, flip redirects, Search Console); trademark later (#185). QuotesDone: legal branch Arabic lists recorded from the owner's LOCAL session (#180; this session's safety rules refuse `--write` on the review lists: give the owner a prompt for his local session instead); all-pages round 5 running (#188), then the same local-session step for its 18 lines, then combine branches. Tasjeel items are the owner's (#187). Firecrawl credits ran out on 2026-12-03 (reset at night; never buy).
## Older START HERE (2026-12-03, 07:45Z; ledger at #170)
Nothing is merged on `quotesdone`; no SQL run, no edge function deployed for the rebrand. Production writes, deploys and merges wait for the owner's explicit go-ahead.
- QuotesDone gate (ledger #107), draft PRs on `ahmadmhdnabilalzain-bot/quotesdone`: #2099 brand, #2100 home, #2101 kit files, #2102 e-mails and PDFs (accepted as code at 783ffd2), #2103 all pages (`claude/all-pages-paper`, NOT ready: portal reviews 10/70 and 9/37 pass, fix lists S1-S13 and C1-C12 with session `session_013JoX2gkLjYkif1auKHSHCr`; two public-page reviews pending), #2104 legal (`claude/legal-no-phone` at 5ed468b, NOT accepted: Arabic check red, 45 lines, tanwin fix and an owner-facing list of changed Arabic requested from session `session_013JoX2eWn6KZDf3551eawci`).
- Owner's rulings that narrow "no phone": assistants may give the registered contact when asked (#114); PDFs and letterhead keep licensed details (#116, #117); archives, suppliers mailbox, "final contact attempt by phone" kept (#119); info@quotesdone.com is the public address (#120). Ministry hotline stays (lead's call).
- Arabic: any Arabic whose wording changes goes to the owner before the review lists are recorded; only the lead records them (`--write`), after his yes (#141, #143).
- After the gate is green: combine branches, full `npm test` against `main`, render a real e-mail and PDF, then ask the owner before the two SQL scripts (`--apply --ddl`), function deploys and merges (#2099, #2100, #2103, #2104, #2102, #2101).
- MubinFlow website: repo `MubinFlow`, PR #2, branch `claude/mubinflow-website` at 42ceab2, session `session_013JoX2gtiWyAgdX1SWQ7rrY` (Fable). Benchmark is Odoo (#136, #139, #142): statement first screen, grid of 23 modules opening in place, no module pages (#110), no build states (#127), no prices (#139). Preview https://mubinflow.pages.dev (Cloudflare Pages project `mubinflow`, direct upload, noindex; `mubinflow.com` not attached; contact form function not deployed). Open for the owner: real screens of the application demo; Arabic list `site/docs/review/arabic-for-review.md`.
- MubinFlow NOW (ledger #169, #170): preview at 8a62299 plus the contact sender; demo form WORKS (Worker `mubinflow-contact`, secret `CONTACT_TO`, service binding `CONTACT_SENDER`, Email Routing on `mubinflow.com`, sender `demo@mubinflow.com`). A deploy must now include the Functions artefacts: `pnpm build:functions` (wrangler, add `--minify`), move them out of `dist`, and send `_worker.bundle` (multipart, its own boundary as content type), `_routes.json` and `functions-filepath-routing-config.json` as extra form fields of the deployment POST; without them the form 404s. Open rounds: build session (merge sender branch, Arabic fixes, mobile panel, privacy provider), Haiku session `session_013JoX2fz4CefWQJHNSvvfPL` (rate limiting). `mubinflow.pages.dev` is reachable from a session now.
- MubinFlow redeploy: in the clone `site/`, `pnpm install --frozen-lockfile && pnpm build`; get an upload JWT through the Cloudflare connector (`GET /accounts/{id}/pages/projects/mubinflow/upload-token`); upload `dist` (check-missing, upload, upsert-hashes; hash = blake3(base64 + extension), first 32 hex; Node needs `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`); `POST .../deployments` with form fields `manifest`, `branch=main` and the `_headers` file as plain text. Confirm by the deployment status and by opening the preview.
- MubinFlow FACT (ledger #150): on sale, customised per client; never say "In development" (older lines below that say so are history). Customisation is the lead argument of its site; action "Book a demo". The corporate site's MubinFlow label must change too.
- Connectors: Firecrawl (reads pages the session cannot reach, e.g. odoo.com; generic queries only, read credits only), 21st Dev (reference only, #122), Cloudflare, Supabase (read-only so far apart from the logo swap).
- Then: Sonobolt rebrand, this site (list under ORDER OF WORK), later a round of QuotesDone platform fixes.

## ORDER OF WORK (owner, ledger #81 to #83, 2026-12-03)
1. QuotesDone website (`quotesdone` repo, no longer read-only for this): new logo (owner dislikes the ring and check mark), MubinFlow colours on everything (ink #10151c, paper #f4f6f8), upgrade, fix issues found, owner's contact details removed and replaced by a form.
2. Sonobolt (`djai-engine` repo): same.
3. Back here. Approved list for this site: contact form sender (Cloudflare, inbox address server-side only), products shown working, hero quality down the page, Arabic, tuning on mobile phones, launch items. NOT wanted: proof figures, Golden Visa, any phone number.
This site is paused at: hero logos clickable, QuotesDone logo in one colour as an interim (`quotesdone-paper.png`).

## QUOTESDONE WORK IN PROGRESS (2026-12-03, step 1 of the order above)
Working copy: `/home/user/quotesdone` (repo `ahmadmhdnabilalzain-bot/quotesdone`, Vercel deploys `main`). Commit subjects there start `ceo: ` with a body line `Assigned: ceo`; PR template headings: Summary, Seat, What changed, How it was verified, Production impact, Risks and rollback.
- `claude/brand-ink-paper`, draft PR ahmadmhdnabilalzain-bot/quotesdone#2099: ink #10151c and paper #f4f6f8, Montserrat, text-only logo ("Quotes" bold, "Done" light; a Q for squares), no phone numbers, info@quotesdone.com, two home-page server errors fixed. Website only.
- `claude/brand-kit-files` (fa800e6), draft PR ahmadmhdnabilalzain-bot/quotesdone#2101: `brand/kit/` logo files and `bucket_manifest.json`. E-mail and PDF brand work: Haiku sub-session `session_013JoX2guxRMUPS7nPfG5Rzd`, branch `claude/brand-emails-pdfs` (review, then run its SQL through the connector and deploy the edge functions).
- `claude/home-redesign`, draft PR ahmadmhdnabilalzain-bot/quotesdone#2100 (stacked on #2099): home page on paper, five sections plus the closing ask. Inner pages still on ink: next.
- MERGE GATE (ledger #107): merge nothing on `quotesdone` until every route and both portals are on the new theme and logo with evidence, e-mails and PDFs too, legal texts and server copy carry no phone number (info@quotesdone.com only), and checks are green against `main`. Running sub-sessions (ledger #108): all pages `session_013JoX2gkLjYkif1auKHSHCr` (`claude/all-pages-paper`), legal and phone numbers `session_013JoX2eWn6KZDf3551eawci` (`claude/legal-no-phone`), e-mails and PDFs `session_013JoX2guxRMUPS7nPfG5Rzd` (`claude/brand-emails-pdfs`). The lead reviews each diff, runs their SQL through the Supabase connector and deploys edge functions.
- LOGO = THE FULL WORD EVERYWHERE (ledger #94, #95): no symbol, no Q. Site, portals, tab and app icons done on #2099. Bucket swap DONE (ledger #103; old files under `brand/_archive/2026-12-03-symbol-logo/`; stub function `brand_logo_swap_once` can be deleted in the dashboard). Still to do: (2) a PR for e-mail and PDF colours and logo code: `supabase/functions/_shared/brand.ts`, `doc_template.ts`, `code_email.ts` (uses the 44 px app tile: switch it to the lockup), `send_outbox/render.ts`, `pdf_native/render.ts`, `_shared/brand_assets/letterhead.html`, `unsubscribe`, `marketing_outreach`, `supplier_ack`, `customer_followup/page.ts`, `stripe_setup_page`, plus a NEW sql script updating `company_brand` (colour.*, logo.*, type.*) and the `templates` rows; the check `scripts/checks/every_pdf_we_issue_is_on_our_template.mjs` requires `brand.ts` to equal those rows, so they change together; (3) docs: `docs/brand/QUOTESDONE_BRAND_GUIDE.md`, `knowledge/COMPANY_CANON.md`, `supabase/seeds/agent_knowledge.seed.sql` still describe the ring and check.
- Supabase connector is on in this account (project `htdblwldjkcgjvmqkbeh`): SQL, edge function deploy, no storage upload. The live site proxies the bucket at `https://quotesdone.com/m/brand/<path>` (reachable from a session, useful to check a swap).
- Checks: `npm run typecheck`, `npm run lint`, `npm test` (about 10 minutes, needs `deno`: `npm install -g deno`). 18 checks fail on `main` here for want of network or database; compare failures against `main`, not against zero. The browser check for the cookie notice hangs here after a build.
- Owner's steps, cannot be done from a session: upload `brand/kit/` to the Supabase `brand` bucket (e-mails and PDFs read the logo there); update the `company_brand` row, then redeploy edge functions for e-mail and PDF colours (the matching `_shared/brand.ts` change is in `git stash` in the working copy, lost when the container ends: redo it from the palette); reissue the versioned legal texts (they still print two numbers and the management address); supplier-portal server copy; confirm the info@ mailbox receives mail.
- MubinFlow domains (ledger #99): `mubinflow.com` and `mubinflow.ae` bought at Tasjeel; both Cloudflare zones ACTIVE (ledger #106); `.ae` and `www` redirect to `https://mubinflow.com`; the apex has no record until the MubinFlow site has a Pages project to attach.
- MubinFlow website (ledger #100): Fable sub-session `session_013JoX2gtiWyAgdX1SWQ7rrY` builds the home page in repo `MubinFlow`, branch `claude/mubinflow-website`, draft PR, then stops for the owner's look. Lead reviews its captures first; deploy to Cloudflare Pages is the lead's step.
- Sonobolt (repo `Sonobolt`): survey done, nothing changed yet. Site in `site-v3/`; colours in `site-v3/src/css/site.css`; contact details in `pages/contact.mjs`, `home.mjs`, `questions.mjs`, `chrome.mjs`, `seo.mjs`, legal `*.md`; no contact form yet; logo stays as it is (ledger #86); the seller contact on invoices is the owner's and accountant's decision.

## CURRENT STATE (2026-12-03, latest): hero without rectangles (ledger #76, #77), waiting for the owner's look
- Hero v5: NO screens, frames, reflections or name tabs. Logos float free (transparent textures from `npm run hero:screens`), each fed by a round bundle of streams that narrows into it (`layout.ts` `buildLanes`, `LANE_SPREAD`, `END_TAPER`); the plane is a borderless veil. Frame-rate guard in `site/src/hero/quality.ts` (pixel budget + governor, unit-tested), used by `mount.ts`. Real-GPU frame rate is still unmeasured: ask the owner for device and browser if he still sees lag. Frames: `docs/website/review/hero-v5/`.
- Performance bar (ledger #79): must be smooth on the owner's Asus VivoBook in Edge (integrated graphics). Home order is now hero, products, point of view, then the rest. Product strips animate by CSS only (no script per frame).
- Products are pictured ONLY by their own logos, never website screenshots (ledger #69). Logos + plate settings: `site/src/assets/products/logos/` (`logos.json`), `site/src/lib/product-logos.ts`, `components/product/{ProductLogo,ProductList}.astro` (ledger #70: no logo boxes; full-width bands in each product's ground with signal lines ending at the logo); one template `pages/products/[slug].astro` for all three. Hero screens are logo textures: `npm run hero:screens`, then re-render posters. Review frames: `docs/website/review/products-logos/`.
- Product logo sources (read-only, never edit those repos): `quotesdone` `public/brand/`, `djai-engine` `docs/brand/kit/logo/`, `HR-Payroll` `docs/brand/logo/final/`. A new product = logo file + `logos.json` entry + `content/en/products/<slug>.json` + slug in `lib/products.ts`.
- Contact form must deliver to the owner's management inbox, address never in the site or repo (ledger #65, #71): needs a server-side sender, not built yet.
- Domains (ledger #73): `quotesdone-technologies.com` (canonical, set in `site/src/lib/site.ts`) and `quotesdone-technologies.ae` (to redirect to .com), registered at Tasjeel. `quotesdone.technologies` was NOT bought; older notes naming it are history. Hosting (ledger #75): Cloudflare Pages project `quotesdone-technologies` (direct upload, no Git link; preview `quotesdone-technologies.pages.dev`), zones for both domains on the owner's Cloudflare account, `.com` apex attached, `www` and `.ae` redirect to it. Nameservers set by the owner; both zones ACTIVE and the `.com` domain active on the Pages project (Cloudflare API, 2026-12-03 02:21Z; not opened in a browser from this session, the host is not reachable from here). Latest deployment: hero v5. Redeploy: `npm run build`, get an upload token through the Cloudflare connector (`GET .../pages/projects/quotesdone-technologies/upload-token`), upload `dist` files (check-missing, upload, upsert-hashes; hash = blake3(base64 + extension), first 32 hex), then `POST .../deployments` with the manifest. The old Render preview is the stale day-one build.
- Branch: `claude/gifted-maxwell-ne88ec` (push only here). Draft PR: ahmadmhdnabilalzain-bot/quotesdone.technologies#1.
- Spec: `docs/website/MASTER_BRIEF.md` (wins over everything). Ledger #57: no design plugins, everything hand-built (three.js, GSAP).
- Hero v4 ("signal to product", ledger #61): `site/src/hero/layout.ts` (pure maths, unit-tested), `scene.ts` (three.js: stream ribbons shader, veil plane, three free-floating product logos), `mount.ts` (poster first; scene on >=768px with WebGL and no reduced motion; `?hero=<0..1>&t=<s>` draws one fixed frame for capture), `components/home/HeroField.astro`. Posters: `node scripts/capture-hero-posters.mjs <url>` writes `public/hero/{wide,tall}.webp`. Review frames in `docs/website/review/hero-v4/`.
- Plugin review pass on the hero done and fixed (ledger #64). In a cloud session `/reload-plugins` does not work: read plugin skills from `~/.claude/plugins/cache/**/SKILL.md`. The environment's setup script installs the plugins at session start.
- Not verified: real-GPU frame rate (only SwiftShader here), Safari, the look at 1024 to 1200px wide (far screen may crop), axe run on the new hero.
- Owner APPROVED the hero direction (ledger #63). Plugins and skills are mandatory for the website (ledger #63 corrects #57): at session start run the owner's `claude-setup.sh` with `SETUP_PACKS=core,library,coding,security,design,motion,3d,marketing,seo,fullstack,ship SETUP_SKIP_TOOLS=1`, then `/reload-plugins`. Next: review pass on the hero with impeccable, unslop, gsap-skills, web-quality-skills, emil skills; then home and inner pages to the same look.
- Sub-sessions were stopped under ledger #60. Parked, not to be merged without approval: `claude/v3-hero-s`, Sonnet home polish session.
- Next after approval: carry the hero's look through home and inner pages; Company page founder section from `site/docs/founder-and-licence-facts-2026-12-03.md` (ledger #62); preview link.
- Facts: Sonobolt = "Launching soon", MubinFlow = "In development", QuotesDone = live. Never "L.L.C."; never link app.sonobolt.com. Licence: DET Dubai Trader Licence No. 1633275, one owner.
- Open owner items: hero verdict; founder name spelling, portrait and contact details to publish; approve product screenshots; contact inbox (`CONTACT_ENDPOINT` empty); domain purchase after approval.
- Run: `cd site && npm ci && npm run dev`. Gate: `npm run lint && npx astro check && npx vitest run && npm run build && npm run check && npm run check:dead && npm run check:dupes && npm run test:e2e -- --trace off`.

Everything below is history from 2026-11-26 (day-1 build, logo work); the branch note there is stale.

## How to resume
1. Read `.claude/skills/session-rules/SKILL.md` (standing rules), this file, `docs/LEDGER.md`.
2. Work on branch `claude/sleepy-newton-64snxe`; push there only.

## Owner's repo map (read-only survey, 2026-11-26)
All under github user `ahmadmhdnabilalzain-bot`.
- `quotesdone` (public): UAE B2B anonymous quotation marketplace; Next.js 16 + Supabase (79 edge functions), Stripe, 3% reveal fee, pre-launch, AI "seats" run the company.
- `ERP` (private): "Manar One" ERP/CRM for UAE scaffolding sales & manufacturing groups; Next.js + Prisma/Postgres; modules sales, stock, production, finance, HR/payroll.
- `djai-engine` (private): "Sonobolt" (code name DJAI) Python engine turning recordings into beat-aligned DJ mixes; FFmpeg, web app via uvicorn.
- `HR-Payroll` (public): HR & payroll product for UAE SMEs; pnpm TypeScript monorepo (engine, WPS SIF, API, contract); web UI paused pending owner's design pick. No README; HANDOVER.md/LEDGER.md instead.
- `quotesdone.technologies` (this repo): currently only the session-rules scaffolding; purpose not yet defined.

## Decision: company hub domain (2026-11-26)
- Goal: all current/future apps live under `quotesdone.technologies` (trade-licence name).
- Domain **not purchased yet** (owner: later). No DNS/hosting changes until it is.
- Owner chose: public company site + app directory at the apex; each app on its own subdomain (separate stacks: Vercel / Render / Docker, so subdomains, not paths).
- Existing apps keep current hosts: quotesdone (Vercel, quotesdone.com/.ae), ERP (Render), HR-Payroll (Render), djai-engine (Docker).
- Next when approved: build hub site in this repo (hosting-agnostic static site), deploy to a temporary Render URL, attach domain + subdomains after purchase. Needs from owner: licence number/emirate/activity, contact details, logo/brand, which apps to list publicly.

## SCOPE (owner, 2026-11-26): this session is for the WEBSITE DESIGN
Stay on the hub website (design, copy, build). Do NOT audit or chase issues in the other apps (QuotesDone, Sonobolt, MubinFlow, ERP); use their public facts only as website content. Known items the owner has seen and parked: `app.sonobolt.com` not resolving; licence-wording mismatch between product sites.

## Website plan (decided by Claude as technical lead, 2026-11-26; details in `docs/website/structure-v1.md` and `copy-v1.md`)
- Stack: Astro 7 static, plain three.js (WebGL2), GSAP; Lenis on desktop only. Hosting: Cloudflare Pages (reuses Sonobolt's deploy workflow), Render as fallback. Supersedes the earlier "temporary Render URL" idea.
- Logo opens the site: drawn from the 43 stroke parts, then a 3D exploded view, then docks into the header (compact cut below 480px).
- One visual idea: the "datum line"; each product is an object on a rail (QuotesDone = sealed plates, Sonobolt = waveform coil, MubinFlow = CAD linework because in development).
- **Owner override (ledger #36): build the COMPLETE site desktop-first with full-quality 3D; phone adaptation (iPhone 13+) comes after.** Still: all words in HTML; no-JS/reduced-motion/no-WebGL fall back to stills; Arabic RTL prepared from day one.
- First milestone is now the FULL HOME PAGE (all 8 scenes) plus inner pages, desktop-first; phone tuning after.
- Hub subdomains for QuotesDone/Sonobolt only redirect; those products keep their own domains (supersedes ledger #12 wording).
- Owner-gated: reference video, 3D-artist budget, final contact/legal details before launch.

## WEBSITE STATUS (2026-11-26, end of build day 1)
- Full home page + 8 inner/utility pages built, desktop-first, in `site/` (Astro 7, three.js r187, GSAP). Gate: lint 0, 187 unit tests, build 18 pages, content+budget checks ok, e2e 101 pass (desktop + iPhone-13 emulation). Run: `cd site && npm ci && npm run dev` (see `site/README.md`).
- PREVIEW (owner approved): https://qdt-hub-preview.onrender.com (Render static site `qdt-hub-preview`, autoDeploy OFF: redeploy via Render MCP `trigger_deploy` or dashboard). Hidden from search (noindex).
- Docs: `site/docs/{integration-notes,polish-notes,typography}.md`, `site/src/three/runtime/README.md`, each scene's README.
- Not awe-level yet (honest): materials/lighting art direction per scene, owner's reference video not received, stills are placeholders, phone phase not done, real-GPU and real-iPhone check not done (all timings were SwiftShader/emulation).
- Open owner items: reference video; font/Arabic timing; 3D-artist budget; copy-deck [OWNER TO CONFIRM] items (email, phone, address, founder line, licence wording); domain purchase; logo-similarity check/lawyer; Sonobolt app link (parked).

## Product portfolio for the company website (owner-confirmed 2026-11-26)
| Product | Public name / domain | Repo | Brand assets | Status |
|---|---|---|---|---|
| Quotation marketplace | QuotesDone, quotesdone.com (+ .ae) | `quotesdone` | `public/brand/`, `/brand` page | **LIVE** at quotesdone.com (English + Arabic); pre-launch commercially, sample data shown |
| AI DJ-mix engine | Sonobolt, sonobolt.com (spelling confirmed by owner 2026-11-26) | `djai-engine` | `docs/brand/kit/` (app icons, BRAND-GUIDE.pdf) | **LIVE** at sonobolt.com (app at app.sonobolt.com). Sonobolt Mix available (AED 99/hour); Sonobolt Studio and Sonobolt Visuals announced "coming soon" |
| HR & payroll | MubinFlow (written "MubinFlow"; domain typed "Mubinflow"), no website yet | `HR-Payroll` | `docs/brand/logo/final/` (typographic wordmark + monogram, SVG/PNG) | engine+API built, web UI paused |
| ERP | "Manar One" — **EXCLUDE from website for now** (name will change) | `ERP` | n/a | in use with a customer |
Verified live 2026-11-26 by fetching both sites. Both already name the company as "QuotesDone Technologies" (QuotesDone states it is licensed by the Dubai Department of Economy and Tourism; Sonobolt's contact block lists the company's Dubai address) — reuse that exact wording on the hub site after checking it against the trade licence. Sonobolt's live site is dark, photographic and editorial: study it as a reference for the hub's tone.
Each product keeps its own brand; the parent logo must not imitate any of them. Future products get added here.

## Workstream: logo then website (2026-11-26)
1. **Logo (CONFIRMED 2026-11-26: Engineered; master assets in `brand/logo/final/`, usage in `brand/logo/README.md`).** Earlier notes follow: Direction = bespoke text logotype in the manner of Emaar/Damac, all-caps QUOTESDONE + TECHNOLOGIES, small companion mark secondary; fully original; no resemblance to the QuotesDone app (no teal/gold/navy, no ring+check). Round 1 (symbol-led) archived at `brand/concepts/round1-archive/`. Round 2 = three lettering directions at `brand/concepts/r2-*` (build scripts included). **Status:** Refined REJECTED by owner (in `brand/concepts/rejected/`); Monolith = candidate, refined v2 done (Q now a stadium bowl with a flat 'Sill' tail; T-E share a 'Lintel' beam; palette Oxblood #6E2230 / Basalt #1D1C1A / Limestone #ECE8E0; 12 SVGs + app icon + build.py; honest weakness: wide flat caps are an established genre, only Sill+Lintel make it ownable, tail descends ~10% below baseline); Engineered COMPLETE (43 animation-ready stroke parts in `strokes.json`; Carbon #0E1013 / Alloy #ECEAE4 / Rhodamine #E3185B accent; weaknesses: stencil-like gaps, TES cluster resembles Tesla/Avant-Garde, small sizes need the compact cut). **Owner chose ENGINEERED (2026-11-26)**; owner says UAE name trademark is cleared; logo-design similarity check in progress (`brand/clearance/`). Legal form of the company is Sole Establishment (not L.L.C.): never print "L.L.C.". Finalists were Monolith vs Engineered; comparison image in `brand/concepts/`; owner decides next. Whichever wins: run trademark clearance and a refinement round before final. Before final use: trademark clearance by a UAE IP lawyer (not done; we cannot certify uniqueness ourselves).
2. **Website (NEXT; waiting for the owner's reference-site video; not started; references logged in `docs/references/website-inspiration.md`).** Waits for logo approval and the owner's reference video. Bar: extremely advanced 3D/motion, futuristic, big-tech, must not look AI-generated. Must present each product from the repos above in the company profile.

## Website quality bar (owner, 2026-11-26)
- 3D/motion: the 99designs 3D gallery is the MINIMUM; aim above it with real-time 3D and scroll-driven choreography, and avoid the generic crypto/AI tropes logged in `docs/references/website-inspiration.md`.
- Copy: Apple-grade: short, concrete, declarative, product-first; no filler or hype words. Every factual claim must be true and checkable (e.g. do not claim market dominance, user numbers or awards we cannot prove); product facts come from the live sites/repos.

## Skills to apply in the website phase (installed; the logo phase used custom agents and did not invoke them: be sure to use these next)
- Copy: `copywriting-kit:brand-voice`, `landing-page-copy`, `copy-edit`, `copy-proof-check`; `anti-ai-writing` / `humanizer` / `unslop` to strip AI-sounding text; `marketing:brand-review`.
- Design/build: `frontend-design:frontend-design`, `superdesign`, `design-superpowers:*` (creative, design-review), `audit-suite:web-animation-design`, `audit-suite:emil-design-engineering`, `audit-suite:vercel-react-best-practices`, `modern-web-guidance`, `ui-consistency:*`, `vectorlab-ux-skills:*` (motion, reduced-motion, viewports), `tweenkit:animation-html`, `remotion:*` (video), `design:accessibility-review`.
- Assets/brand: `zizi-skills:design-assets` (logos, favicons, raster-to-vector), `aitopia:aitopia-brand-kit` (second-opinion brand kit), Canva connector (`canva:*`) for decks and social templates.
- Audit before release: `audit-suite:full-audit`, `engineering:code-review`, `supermatt:code-review`, `zizi-skills:security-and-hardening`.

## Checkpoint 1 — 2026-11-26
**Done**
- Repo was empty. Added standing rules skill, `CLAUDE.md` (imports rules/handover/ledger so they reload after compaction), `docs/LEDGER.md`, this handover.

**Global install:** copy of the skill is in `global/session-rules/`; container's `~/.claude` is ephemeral, so re-install on the owner's machine/account per `global/README.md`.

**In progress:** nothing.

**Next:** await owner's business direction for the product (no product scope defined yet).

**Decisions:** rules live in-repo (skill + CLAUDE.md) so they apply across accounts.

**Stack / how to run:** not yet defined.

**Gotchas:** none yet.
