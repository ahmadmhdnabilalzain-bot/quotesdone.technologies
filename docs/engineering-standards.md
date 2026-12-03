# Engineering standards

How we build, for every contributor and every AI agent on this repo. Keep it in the repo; point `CLAUDE.md` at it with `@docs/engineering-standards.md`. The bar is the strongest software company in the world — not "it works".

## 0. The reflex before any work
Before designing or building anything — a feature, a screen, an API, a schema, a deploy — ask: **how would the best global company in this category do it?** Name the reference (Stripe for payments and dashboards, Linear for product UI, a top fintech for auth), say what they do that we are not, and build to that bar. If the output would not survive a side-by-side with that reference, it is not done.

## 1. Code
- Organised: clear module boundaries, small functions that do one thing, one job per file, no dead code, names that say what they do.
- Readable: no long lines (enforced); early returns over deep nesting; comments explain *why*, not *what*.
- Debuggable: errors carry context; a failing check prints its cause; log at boundaries; never swallow an exception.
- Typed and strict: strict type-checking on; no `any` escape hatches without a written reason.
- Every file passes the gate in section 4 before it is called done.

## 2. Architecture and scale (built to carry many customers from day one)
- Authorisation enforced on the server for every request; never trust the client for price, quantity, role or access. Row-level access control; users see only their own data.
- Validate all input on the server; parameterise every query; no N+1; indexes and pagination on common queries.
- Stateless services; caching where it pays; timeouts and bounded retries on every outbound call; idempotency keys on anything that charges or mutates.
- Secrets only in environment variables, never in client code or git. Pin dependencies and CI actions to exact versions.
- Measure before optimising: find where time is spent, change one thing, compare before and after.

## 3. Fewer bugs (this is a process, not luck)
- Write the failing test first for any real logic. Reproduce every bug with a test before fixing it.
- After three failed attempts at a fix, revert to the last green commit, write down what was learned, and change approach. Never weaken or delete a test, or skip a check, to go green.
- Find bugs with a reproducing test and an independent reviewer (a fresh-context agent), not by eye.
- Do not invent APIs: check the installed version and the official docs, and run the code.

## 4. The gate (nothing ships red)
Run before every merge; wire it into CI and a pre-commit hook:
- type-check, lint (with a complexity limit and import-boundary rules), format check
- unit and integration tests; mutation testing on the critical logic
- duplicate-code and dead-code scan
- dependency and secret scan
- build the production bundle
- for UI: the design evidence gate (section 6) and Core Web Vitals
Suggested tooling (adjust per stack): Biome or ESLint + dependency-cruiser, jscpd, knip/vulture, Stryker/mutmut, gitleaks, osv-scanner, Vitest/pytest. TS/JS and Python diagnostics via language servers.

## 5. Continuity (any machine, any account continues)
State lives in the repo, not in one person's or account's head:
- `HANDOVER.md` — a "START HERE" block (date, current branch, next step), then state, how to run, layout, known limits.
- `LEDGER.md` — append-only decisions, standing instructions and plan, dated, never rewritten.
- Start a session by reading those; end it by updating them, then commit and push. If a handover already holds the decisions, proceed on it — don't re-brief.

## 6. Design (never looks AI-made)
- One type family; display 40–80px with tight tracking; body 15–17px at 1.4–1.5 line-height; at most 2–3 weights.
- One chromatic accent, reserved for actions; off-black text, never pure black; sections separated by surface colour, not divider lines.
- Hairlines and surface steps instead of heavy shadows; one small radius per element type; at most two filled CTAs per view.
- Real product imagery, not emoji or stock. Short, uniform motion; honour `prefers-reduced-motion`.
- Ban the AI tells: purple→blue gradients everywhere, three identical cards, default 16px Inter headings, glow/glassmorphism without reason, filler copy.
- Evidence gate before "done": measured styles vs tokens; WCAG 2.2 AA (contrast, visible focus, 320px reflow); screenshots at 375/768/1280/1440 with no horizontal scroll; Core Web Vitals p75 (LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1); side-by-side with the chosen reference brand.

## 7. UAE-first compliance (default for every product)
Launches are UAE-first. Treat as launch requirements, verified against the official source (u.ae, mof.gov.ae, tax.gov.ae, MoHRE, TDRA; DIFC/ADGM if in those zones) — this is engineering guidance, not legal advice:
- UAE PDPL (Federal Decree-Law No. 45 of 2021): lawful basis, consent, data-subject rights, breach notice, cross-border transfer controls.
- Arabic and RTL parity on consumer-facing content; VAT 5% compliant invoices; corporate tax readiness; e-invoicing-ready invoicing.
- WPS SIF for payroll; TDRA consent rules for marketing and SMS; the correct financial licence (Central Bank / VARA / DIFC / ADGM) for anything touching payments or lending.

## 8. Shipping
- Don't deploy to production on a Friday unless trivially reversible. Have a rollback plan and run it in staging.
- Error tracking, uptime checks and alerts before launch. Separate dev, staging and production credentials.
- Client-side code can always be read: keep secrets and business logic on the server. Obfuscation is a cost-raiser, not protection.
