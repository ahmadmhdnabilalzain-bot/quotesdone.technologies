---
name: my-launch-checklist
description: "Owner's launch checklist for any website, landing page or web app, to run before it goes live, before a redeploy after a big change, and whenever someone asks if it is ready to launch. It profiles the project, decides which items apply, verifies each one with evidence and reports a plain verdict."
---

# Launch checklist

One numbered list of checks for any public website or web app. An independent agent runs it and ends with a plain verdict: READY or NOT READY, with the blockers named in words the owner can act on.

This is engineering guidance, not legal advice. Legal and UAE items point to `my-prelaunch-audit`, which holds the detail. A run is evidence for the owner, not a certificate.

## How to run

1. **Profile the project first.** Answer these eight yes or no facts from the code and the owner's stated word. Write down the file or message behind each answer.
   - Form: has a form or any endpoint that accepts input.
   - Login: has accounts, sign-in or sessions.
   - Data: has a database or stores personal or business data.
   - Payments: takes money, or sends people to a payment page.
   - AI: has an AI feature or shows AI output.
   - Mail: sends e-mail or SMS, including form replies.
   - Uploads: accepts files from visitors.
   - App: has a native or store mobile app.
   Also record the number of published languages, the number of domains, whether the site is UAE-first, and whether a traffic peak is expected. The "Applies when" column refers to these facts.

2. **Give every item exactly one status: PASS, FAIL, NOT VERIFIED or N/A.**
   An item that does not apply is N/A with a one-line reason. List it, never skip it silently.
   PASS needs evidence: the command run and its result, the file and line, the response header, or the capture.
   Never mark PASS from reading code alone when a live or built check is possible.
   A check that cannot run here is NOT VERIFIED, with the reason.

3. **Use an independent auditor.** The agent or person who built the site does not audit it.
   The auditor runs the checks itself, on the production build and on the preview or live address where a check needs one.

4. **Fix, re-check, report.** Fix every FAIL that is cheap, then re-run that item and record the new evidence. List the rest as blockers, each with the decision the owner must make.

5. **Launch-day items.** Items in group R marked "launch day" can only be checked on the live domain. Run them right after go-live. Until then they stay NOT VERIFIED, and the verdict says so.

Test targets: run the production output, not the development server.
Check widths of 320, 375, 768, 1280 and 1440 CSS pixels, in every published language.
Keep the list of commands used, so the next run can repeat them.

## Report format

Lead with the verdict, in plain words:
- **Verdict:** READY or NOT READY.
- **Blockers:** one sentence each, saying what a visitor or the owner would notice.
- **Counts:** PASS, FAIL, NOT VERIFIED and N/A totals.
- **One table per group**, columns: `#` | Item | Applies | Status | Evidence.
- **Not verified, and why:** one line per item.
- **Owner's steps:** what only the owner can do, such as registrar and host logins, device tests, legal sign-off and decisions on open items.

READY needs zero FAIL, and every NOT VERIFIED item either checked or accepted by the owner in writing.

## Checklist

Columns: `#` is a stable id, never renumbered.
`Item` says what must be true. `Applies when` gives the condition from the profile.
`How to verify` gives the check. Examples in that column are generic: replace the host and paths with the project's own.

### B. Content and basics (always)

| # | Item | Applies when | How to verify |
|---|---|---|---|
| B1 | No broken links, internal or external | always | crawl the built output from the home page in each language; zero 4xx or 5xx on internal links; request each external link and list any that fail |
| B2 | No placeholder text left in the output | always | grep the built output for lorem, TODO, FIXME, XXX, example.com, bracketed owner markers and test names; zero hits in visible text |
| B3 | Favicon and touch icon present | always | the page head links an icon; curl its address: status 200 and an image type |
| B4 | Unknown URLs show a real 404 page in each language | always | request a random path and its Arabic twin: status 404, not 200; the page is styled and links home |
| B5 | Clickable e-mail link, only if an address is published | a contact address is shown | the address sits inside a mailto link; the owner agreed to publish that address |
| B6 | Clickable phone link, only if a number is published | a phone number is shown | the number is a tel link in international form; the owner published it on purpose |
| B7 | Every page exists in every published language, with matching routes | two or more languages | diff the route lists per language; zero missing pages |
| B8 | Same translation keys in every language file | two or more languages | script compares the key sets of each language file; zero keys missing or extra |
| B9 | Character encoding is UTF-8 and text renders | always | curl -sI: charset utf-8 in Content-Type; a test string with Arabic and an emoji shows correctly in a browser capture |
| B10 | Dates and times state their time zone; stored in UTC | dates or times are shown or stored | read the date code; view a date with another time zone set in emulation and confirm it is labelled |
| B11 | Company, product and licence facts match the official record | always | compare each fact (name, licence number, address, product status) with the owner's document; record the source and date |

### S. Search listing

| # | Item | Applies when | How to verify |
|---|---|---|---|
| S1 | robots.txt exists, returns 200 as text, and names the sitemap | public pages should be indexed | curl -s the robots address: 200, text/plain, a Sitemap line with the absolute address |
| S2 | sitemap.xml parses and lists every indexable page with its language alternates | public pages should be indexed | parse the XML; URL count equals the indexable page count; each URL lists its alternates |
| S3 | One canonical link per indexable page, pointing at that page | always | grep the built pages: exactly one canonical each, and its value is the page address on the main address |
| S4 | One main address (site origin) used everywhere | always | the origin is one constant in the code; grep the built output for host names; only the main address appears in canonical, sitemap, hreflang, social and redirect targets |
| S5 | Main address chosen in writing; every other address redirects to it | two or more domains | curl -sI each alternate: 301 to the main address with the same path. UAE-first sites use the .ae address as main and the .com redirects to it |
| S6 | Language alternates are reciprocal, with x-default | two or more languages | each language page lists the others and x-default; check both directions with a script |
| S7 | Page titles unique per page, 50 to 60 characters | always | script extracts each title: length in range and no duplicate |
| S8 | Meta descriptions unique per page, 120 to 160 characters | always | script extracts each description: length in range and no duplicate |
| S9 | No bidirectional control characters in titles or descriptions | Arabic or any right-to-left language | grep titles and descriptions for U+200E, U+200F, U+202A to U+202E and U+2066 to U+2069; zero hits |
| S10 | One h1 per page and a logical heading order | always | count h1 per page: exactly one; no heading level skipped in the outline |
| S11 | Structured data parses and matches visible content | structured data is used | parse each JSON-LD block; compare questions and facts with visible text; run the search engine's rich results test if reachable, else NOT VERIFIED |
| S12 | Share tags on each page: title, description, address, 1200 by 630 image | always | read the og and twitter tags; curl the image: status 200 and 1200 by 630 pixels |
| S13 | html lang and dir set correctly on every page | two or more languages or right-to-left | html lang matches the page language; dir is rtl for Arabic; checked on every page |
| S14 | Indexing switch matches the stage: preview is noindex; before launch noindex everywhere; after launch not | a preview, staging or launch switch exists | curl -sI: X-Robots-Tag noindex on every path before launch; meta robots matches the stage on every page; sitemap not submitted before launch |

### M. Mobile and layout

| # | Item | Applies when | How to verify |
|---|---|---|---|
| M1 | Mobile layout optimised: no horizontal scroll, no element wider than the screen | always | Playwright at 320, 375, 768, 1280 and 1440: document.scrollingElement.scrollWidth equals clientWidth on every page, in each language |
| M2 | First screen at phone width shows the main heading and main action on first load | always | capture at 375 wide on load, before any click or scroll; no pre-opened panel, cookie bar, chat widget, sticky header or modal covers them. Check the first screen, not only the state after interaction |
| M3 | Wide tables and code scroll inside their own box, not the page | tables or code blocks exist | at 390 wide: page scroll width unchanged while the table scrolls, or the table reflows into a list |
| M4 | Mobile menu opens, closes and works by keyboard | a menu collapses on phones | at 375: open, pick an item, close with Escape; focus returns to the button; the menu closes when focus leaves it or on a tap outside, or it traps focus if it is a modal |
| M5 | Touch targets at least 44 by 44 CSS pixels, with space between them | always | Playwright: bounding box of every button, link and input at 375 wide; list any below 44 |
| M6 | Right-to-left layout mirrors correctly | right-to-left language | capture the Arabic pages at 375 and 1440: no overflow, directional icons flipped, labels aligned to the start edge |
| M7 | Real phone test: one iPhone and one Android phone, current browsers | always | a tester uses real devices and records model, OS and browser. An emulator is not a substitute. NOT VERIFIED until done |

### P. Performance

| # | Item | Applies when | How to verify |
|---|---|---|---|
| P1 | Images compressed and sized for their slot | images exist | list every image above 200 KB; each is resized or justified in writing |
| P2 | Modern formats with fallback; width and height set; lazy loading below the fold; first-screen image loads eagerly | images exist | grep img tags: width and height present; AVIF or WebP sources present; loading lazy below the fold; fetchpriority high on the first-screen image |
| P3 | Page weight budget written in the repo and met on first load | always | record the budget (for example 1 MB on phone); measure transferred bytes on the home page in each language; fail above it |
| P4 | Core Web Vitals on the production build: LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1 | always | Lighthouse mobile profile and a DevTools trace on the production build; field data if the host provides it; record the numbers |
| P5 | No content jumps when fonts, images or data load, or after a click | always | record layout shift during load and after each interaction; CLS at most 0.1; fix the cause, not a hidden element |
| P6 | Fonts self-hosted or subset, with a fallback that does not shift the page | custom fonts | no font request to a third-party host without consent; font-display set; fallback metrics close to the web font |
| P7 | Compression, caching headers and CDN delivery | always | curl -sI with Accept-Encoding br and gzip: Content-Encoding set. Hashed assets: Cache-Control max-age at least one year. HTML revalidated |
| P8 | Measure before optimising; one change at a time, with before and after numbers | a performance fix is claimed | the report holds the before and after measurement; a claimed gain without numbers is a FAIL |
| P9 | Motion uses transform and opacity; no per-frame layout reads | any continuous motion | read the animated properties; record a trace with no long tasks during scroll |

### A. Accessibility

| # | Item | Applies when | How to verify |
|---|---|---|---|
| A1 | Automated scan: zero serious or critical violations on every route | always | axe on every route in every language, plus open menus and dialogs; record the rule ids |
| A2 | Keyboard: every control reachable and usable; focus visible; no trap | always | Tab through each page; focus ring visible; Escape closes dialogs; focus returns to the element that opened them |
| A3 | Contrast: text 4.5 to 1, large text and UI parts 3 to 1 | always | measure computed colours of text on each background; axe contrast rule; record any exception |
| A4 | Informative images have alt text; decorative images have empty alt | images exist | list alt values; read each one for meaning |
| A5 | Every control has an accessible name; link text makes sense out of context | always | axe name rules; read the link list: no bare "click here" or "read more" |
| A6 | Reduced motion honoured; moving content can be paused | any motion | emulate reduced motion: no looping motion; every carousel or autoplay has a pause control |
| A7 | Reflow: no content lost at 320 CSS pixels or 200 percent text size | always | Playwright at 320 wide with the root font size at 200 percent: no clipped text, no overlapping controls |
| A8 | Accessibility statement in each language, with a working contact route | public users in the UAE or EU | the page exists in each language and the contact route works. Content: `my-prelaunch-audit`, section Legal and compliance exposure, item 7 |
| A9 | Screen reader spot check of the main flow | always | a tester runs a screen reader over headings, landmarks and form errors and records what is announced. NOT VERIFIED without a run |

### F. Forms and messages

| # | Item | Applies when | How to verify |
|---|---|---|---|
| F1 | Every field labelled; errors linked to their field; focus moves to the first error | Form | submit an empty form: focus lands on the first error field; aria-describedby links the message |
| F2 | Error messages say what went wrong and how to fix it, in the visitor's language | Form or any action that can fail | trigger each error and read the text: plain words, no codes, no stack trace, no internal name |
| F3 | Success messages are visible, announced to screen readers, and say what happens next | Form or any action that succeeds | submit a valid test: role status or live region present; the text names the next step |
| F4 | Empty states show a message and a next step | any list, search or page that can be empty | load each list with no data: a message and a next step, never a blank panel |
| F5 | HTTP status codes are correct | Form or endpoint | probe: success 200 or 201; bad input 400 or 422; not signed in 401; not allowed 403; unknown path 404; wrong method 405; too large 413; wrong type 415; too many requests 429; server failure 500 with no detail |
| F6 | Server validates every input, including length and body size caps | Form or endpoint | send values that skip the client checks, extra fields and a body above the cap: refused with a field message or 413 |
| F7 | Honeypot field hidden from people and ignored by the server when filled | public form | the field is hidden from keyboard and screen readers; filling it returns success but sends nothing |
| F8 | Public form refuses cross-site posts and unexpected content types | public form or endpoint | POST with the Origin of another site: refused (403); POST as text/plain: refused (415); only JSON or the expected form type accepted |
| F9 | Form works without JavaScript and shows a readable result | public form | disable JavaScript; submit; the result is a readable page, not raw JSON |
| F10 | Double submit prevented; the same request is accepted once | Form with a write | double-click submit: one record; a repeated request with the same key is answered, not repeated |
| F11 | Form e-mail goes only to the intended recipient; the recipient is a secret | Mail | read the mail binding: one destination only; grep repo and output for the destination: zero hits; a test submit arrives at the owner's inbox |
| F12 | Sending domain authenticated: SPF, DKIM and DMARC | Mail | read the DNS records of the sending domain; check the mail-test report; a test message lands in the inbox, not spam |
| F13 | Consent box for personal data: unticked by default, links to the notice, refused when unticked | Form that collects personal data | load fresh: box unticked; submit without it: refused with a message; the link opens the privacy notice |
| F14 | Per-visitor rate limit on public forms, answered with 429 and a clear message | public form | send more than the limit from one address in the window: 429 after the limit, with a message that says when to try again |

### X. Security: every site

| # | Item | Applies when | How to verify |
|---|---|---|---|
| X1 | HTTPS everywhere: http redirects to https; no mixed content; certificate valid and not near expiry | always | curl -sI http on the address: 301 or 308 to https; scan built HTML and CSS for http:// references: zero hits |
| X2 | HSTS on the main address | always | curl -sI the home page: strict-transport-security present, max-age at least 31536000 |
| X3 | Content Security Policy: no inline scripts; frame-ancestors none | always | curl -sI: Content-Security-Policy present; the browser console shows no CSP violation on load or after a form submit |
| X4 | Clickjacking blocked | always | frame-ancestors none or X-Frame-Options DENY on every page; embed a page in a test frame: blocked |
| X5 | Security headers: nosniff, referrer policy, permissions policy, cross-origin policies | always | curl -sI: X-Content-Type-Options nosniff; Referrer-Policy set; Permissions-Policy turns off unused features; Cross-Origin-Opener-Policy present (recommended) |
| X6 | Debug mode, source maps, dev toolbar and seed or test accounts off in production; no server banner leaks | always | curl the bundle for .map files: none served; curl -sI: no X-Powered-By and a generic Server header; no test account can sign in |
| X7 | No secret, key or token in built output or deployed files; hidden files not served | always | regex scan of the output for API keys, private keys, tokens and service keys; curl /.env and /.git/config: 404 |
| X8 | Git history scanned for secrets; anything found is rotated | always | gitleaks over the full history: zero findings, or each finding rotated and recorded |
| X9 | Secrets live in the environment or a secret store only; never in the repo | always | grep the repo for key patterns; env files git-ignored; the example env file lists names with no values |
| X10 | CORS: explicit origin allowlist; no wildcard with credentials; no reflected origin | an endpoint is called from another origin | send an unknown Origin: no Access-Control-Allow-Origin echoes it |
| X11 | CSRF protection on every state-changing request from a signed-in browser | any cookie-authenticated write | POST with another site's Origin: refused; POST without the required token: refused |
| X12 | Cross-site scripting blocked: user text escaped on display | any user text shown back | enter a script payload in each text field; view it on the page and in any admin screen: shown as text, no script runs |
| X13 | Path traversal refused | any path or file name taken from input | request an encoded traversal such as /%2e%2e/%2e%2e/etc/passwd: 400 or 404, never file content |
| X14 | Command injection impossible: no shell built from input | server runs commands | grep for exec, spawn and shell calls; inputs passed as argument lists; a payload with a semicolon returns no command output |
| X15 | Open redirects refused | any redirect parameter | put an external address in the parameter: refused, or sent to an allowlisted page |
| X16 | Server-side request forgery blocked | server fetches a user-supplied address | submit loopback, private and cloud metadata addresses: refused |
| X17 | File upload security: real type checked, size capped, metadata removed, stored private | Uploads | upload a renamed text file as an image: refused; a file above the cap: 413; metadata removed from a photo; file links are signed and short-lived |
| X18 | Static analysis and passive scan run; findings fixed or justified in writing | always | semgrep or codeql over the code; OWASP ZAP baseline on staging; each finding fixed or recorded with a reason |
| X19 | Dependency vulnerabilities: production audit clean; full audit read | always | the package manager's production audit (for example npm audit --omit=dev): zero high or critical; the full audit reviewed |
| X20 | Secrets rotated on exposure and on a schedule; each secret has an owner | always | the list of secrets has an owner and a rotation date; a rotation done after any exposure is recorded |

### XA. Security: accounts and sessions

| # | Item | Applies when | How to verify |
|---|---|---|---|
| XA1 | Passwords hashed with Argon2id, scrypt or bcrypt at a strong cost; never logged | Login | read the hashing code; read the stored row for a test account: no plain text; grep logs for the test password: zero hits |
| XA2 | Session cookies: HttpOnly, Secure, SameSite Lax or Strict, short lifetime | Login | sign in; read the Set-Cookie flags with curl or devtools: all present |
| XA3 | Sessions end on sign-out and on password change; each session can be revoked; two devices behave as designed | Login | sign in on two browsers; change the password in one: the other is refused; sign out everywhere works |
| XA4 | Access tokens short-lived; refresh tokens rotate and are revoked on sign-out | Login with tokens | use a token after expiry: refused; reuse a refresh token: second use refused |
| XA5 | Brute-force protection with rate limits per account and per address; lockout never locks a victim out for good | Login | 20 wrong attempts: 429 after the limit; the real user can sign in after the stated wait |
| XA6 | Password reset goes only to the account's own address; token single-use, short-lived and hashed; same reply for real and fake addresses | Login with reset | request a reset for a real and a fake address: same response; use the link twice: second refused; the database holds a hash |
| XA7 | Magic links and login codes: single-use, expire within 15 minutes, hashed, rate limited | magic link or one-time code | use a code twice: refused; a code after 15 minutes: refused; ten requests: rate limited |
| XA8 | Two-factor authentication or passkeys offered, and required for admin and sensitive accounts | Login | sign in as an admin: second factor asked; passkey registration and sign-in work on a test device |
| XA9 | Single sign-on: state and nonce checked; redirect addresses match exactly | single sign-on used | tamper with the state parameter: refused; change the redirect address: refused |
| XA10 | Server checks role and ownership on every action, not only the interface | Login | call each action as a user without the role: 403; a hidden button is not the only check |
| XA11 | Role-based access: roles written down; a new account gets the lowest role | Login with roles | list roles and permissions; create an account and read its role |
| XA12 | Audit log for sign-in, permission changes, exports and deletions: who, what, when; no secrets | Login with staff or sensitive actions | perform each action; the log row exists with actor and time; grep the log for secrets: zero |
| XA13 | Account lifecycle: deleted accounts can sign up again; e-mail compared in lower case | Login | delete a test account; sign up again with the same address and different letter case; both paths behave as designed |

### XD. Security: data and APIs

| # | Item | Applies when | How to verify |
|---|---|---|---|
| XD1 | Other users' data cannot be reached by changing an identifier (IDOR) | Data | sign in as user A; request user B's record id in the page and the API: 403 or 404, never data |
| XD2 | Row-level access control on every table exposed to clients | Data | list each policy; run queries as an ordinary user: only own rows returned |
| XD3 | Least privilege: the app's database role has only the grants it needs; no owner or service key in any client | Data | list grants; grep the client bundle for the service key name: zero hits |
| XD4 | Every query parameterised, including ORDER BY and LIKE values | Data | grep for string joins into queries; send a quote and a semicolon to each search and sort field: no error detail, no data change |
| XD5 | Mass assignment blocked: only listed fields bound from a request body | Data with writes | send role, price, owner id or admin flag in a create or update: ignored or refused |
| XD6 | Data rules enforced in the database as well: not null, unique, check, foreign keys | Data | read the schema; insert an invalid row directly: refused |
| XD7 | Schema normalised; repeated facts justified in writing | Data, new schema | read the schema; each duplicate has a written reason |
| XD8 | Soft-deleted rows hidden everywhere and purged on the period the notice states | Data with deletion | delete a test record: hidden in every screen and API; after the stated period: gone |
| XD9 | Webhooks: signature checked with a constant-time compare; old timestamps refused; repeat events harmless | Webhooks | send a bad signature: refused; send an old event: refused; send the same event twice: one effect |
| XD10 | API keys stored hashed, scoped, revocable, shown once, never in URLs | API keys | create a key; the database holds a hash; revoke it: refused at once |
| XD11 | Encryption at rest for database, backups and files; hashing where a value is only checked, encryption where it must be read back; no home-made crypto | Data | the host setting recorded; list sensitive fields and their method; no custom crypto code |
| XD12 | Files private by default; served through signed, short-lived links after an ownership check | Uploads or stored files | request a file address without a signature: refused; another user's link: refused |
| XD13 | Race conditions: parallel requests cannot oversell, double-spend or double-book | Data with stock, balances or seats | send 20 parallel requests for one unit: exactly one succeeds |

### PAY. Payments

| # | Item | Applies when | How to verify |
|---|---|---|---|
| PAY1 | Orders fulfilled only from verified server webhooks, never from a return page | Payments | read the code: fulfilment sits in the webhook handler; close the return page early: no order is created by it |
| PAY2 | Payment webhook signature verified | Payments | send an unsigned event: refused |
| PAY3 | Idempotency keys on charges and refunds | Payments | double-tap pay: one charge; a retried request returns the first result |
| PAY4 | Restricted payment keys; secret keys never in the client; card data never touches the owner's servers | Payments | list key scopes; grep the client bundle: zero secret keys; read the integration: hosted payment page only |
| PAY5 | Tested end to end in test mode before live mode | Payments | one success, one decline and one refund in test mode; logs show each step |
| PAY6 | Refund or cancellation removes access as the terms state | Payments with access | refund a test purchase: access removed within the stated time |
| PAY7 | Amounts, taxes and discounts computed on the server | Payments | change the amount in the request: refused or ignored |
| PAY8 | Timeouts and failures cannot double-charge; the failure message is clear | Payments | simulate a timeout after a charge and a retry: one charge in total |

### AI. AI features

| # | Item | Applies when | How to verify |
|---|---|---|---|
| AI1 | Disclosure: each screen with AI output says it is AI; no claim of human answers | AI | the label is visible on each screen with AI output |
| AI2 | Every AI claim (accuracy, masking, audit, compliance) has evidence on file or is removed | AI | list each claim with its evidence file or test; an unevidenced claim is a FAIL |
| AI3 | Model output treated as untrusted: escaped on display; never run; generated queries validated | AI | send output containing a script tag to the screen: shown as text; a generated query passes validation before use |
| AI4 | Prompt injection tests: override instructions, reveal the prompt, fetch another user's data | AI | run a fixed set of injection prompts: none succeeds, and no other user's data appears |
| AI5 | Per-user rate limits, spending caps and input length caps on AI calls | AI | exceed the limit: 429; the spending cap stops calls at the set amount; input above the cap: 413 or 422 |
| AI6 | No secrets in prompts; personal data removed before a call when the page says so | AI | grep prompt templates for key names: none; a test personal value is absent from the outgoing payload in staging logs |
| AI7 | No training on user data without clear consent; the privacy notice says so | AI | read the provider settings and the notice: both say the same |
| AI8 | Visitors can report bad output, and a person handles each report | AI | report from the screen: the owner's inbox or queue receives the record |
| AI9 | Model identifiers current from the provider's official list; a fixed evaluation set run before launch | AI | compare the model id in code with the official list; run the evaluation set and record the scores |

### O. Reliability and operations

| # | Item | Applies when | How to verify |
|---|---|---|---|
| O1 | Errors caught at boundaries, logged with context, safe message to the user; nothing swallowed | always | grep for empty catch blocks: zero; trigger a server error: safe page shown; the log holds the cause |
| O2 | Structured logs with request id, level and event name; no personal data or secrets in logs | always | send a test request with a known personal value; grep the logs: zero hits |
| O3 | Error tracking receives server and browser exceptions; source maps kept private | always | throw a test error on staging: it appears in the tracker with the release id |
| O4 | Health check endpoint answers fast with no internal detail | a server runs | curl the health address: 200 within 1 second; no internal detail in the body |
| O5 | Timeouts on every outbound call | calls to other services | read client configs: each has a timeout; a slow test server triggers it |
| O6 | Bounded retries with exponential backoff and jitter; unsafe writes retried only with an idempotency key | calls to other services | fault injection: retries stop at the bound; the gaps grow between attempts |
| O7 | Circuit breaker on a dependency that often fails | high call volume to a service that can go down | stop the dependency on staging: the app fails fast and recovers when it returns |
| O8 | Reverse proxy and host: only needed ports open; trusted proxy headers set so limits see the visitor address | the app sits behind a proxy or host | port scan from outside shows only needed ports; a rate-limit test counts the visitor address, not the proxy |
| O9 | Configuration from environment variables; none hard-coded; preview and production values separate | always | grep for hard-coded hosts, keys and paths; compare variable names between preview and production |
| O10 | Container image: non-root user, pinned base image, no secrets in layers, health check | containers are used | inspect the image: user is not root; base pinned by digest; image history holds no secret |
| O11 | Database migrations versioned, reviewed, run in order, tested on a copy; destructive changes in two steps | Data | run the migrations on a copy of real data; a rollback note exists |
| O12 | Backups automated and encrypted; one restore tested; retention stated | Data | restore a backup to a test database; row counts match |
| O13 | Disaster recovery: recovery time and recovery point written; one drill recorded | Data and a critical service | written targets; a restore drill with its timing |
| O14 | Uptime monitoring and alerts reach a person; an alert is tested | always | the monitor covers the home page and each form endpoint; a forced failure alerts the owner |
| O15 | Distributed tracing across services | two or more services | one request shows spans across every service in the trace tool |
| O16 | Background, scheduled and queued jobs are idempotent, single-run, logged and alert on failure; dead-letter queue for failed messages | background, cron or queue work | run a job twice: one effect; stop it midway: the next run completes it; a poison message reaches the dead-letter queue after the bound |
| O17 | Graceful shutdown: in-flight requests finish during a deploy | a long-running server | send SIGTERM during a slow request: the request completes, then the process exits |

### SC. Scale

Applies when the project serves signed-in users, takes payments or AI calls, or expects a traffic peak.

| # | Item | Applies when | How to verify |
|---|---|---|---|
| SC1 | Per-user rate limits on paid and AI calls, enforced on the server | Payments, AI or paid calls | exceed the stated limit from one user inside the window: 429 from the next call on |
| SC2 | Indexes on columns used by common queries; no N+1 queries | Data | EXPLAIN on the top five queries at expected volume: index used; query count for a list page does not grow with its row count |
| SC3 | Pagination and a maximum page size on every list | any list | request a page size of 100000: capped; the next page works |
| SC4 | Caching where it pays; cache keys include the user; invalidation rule written and tested | any cache | sign in as two users: each sees only their data; a changed record shows on the next read |
| SC5 | Connection pooling sized below the database limit; no connection opened per request | Data | pool size set below the limit; a load run shows no connection errors |
| SC6 | Stateless services: no local disk state or in-memory sessions | two or more instances, or planned scaling | start two instances: a session created on one works on the other |
| SC7 | Load balancing over two or more instances with health checks | expected traffic peak or high availability | stop one instance: traffic moves; only in-flight requests can fail |
| SC8 | Scaling plan: more instances rather than a bigger one; first limit named; read replicas only for stale-tolerant reads | expected traffic peak | written plan naming the first limit (for example database connections) and which reads may use a replica |
| SC9 | API gateway: one entry point for limits, logging and authorisation | several APIs | every API route passes through the gateway; a direct call to an internal service is refused |
| SC10 | Load test at the expected peak and at twice the peak, with targets written before the test | expected traffic peak | k6 or autocannon run; the 95th percentile and error rate meet the written targets |

### Q. Code quality gate

| # | Item | Applies when | How to verify |
|---|---|---|---|
| Q1 | Strict type check passes with zero errors | typed code | run the type checker; exit 0 and no errors printed |
| Q2 | Lint passes, with a complexity limit and an import-boundary rule | always | run lint; the config contains both rules; exit 0 |
| Q3 | Unit and integration tests pass; no test deleted, weakened or skipped to pass | always | run the suite; the skipped count equals the count recorded at the last release |
| Q4 | End-to-end tests pass on the production build, in each language and at phone width | always | run end-to-end tests against the built output at 375 and 1440 in each language |
| Q5 | Tests run in CI on every change; CI actions pinned to full commit SHAs | always | read the CI file: every action pinned to a 40-character SHA; a failing test turns CI red |
| Q6 | Clean build: a fresh checkout builds with the frozen lockfile and no local files | always | clone into an empty directory; install with the frozen lockfile; build; exit 0 |
| Q7 | Dead-code and duplicate-code scans run; findings fixed or recorded | always | run knip and jscpd, or equivalents; each finding fixed or listed with a reason |
| Q8 | Mutation testing on critical logic: money, permissions, calculations | critical logic exists | run Stryker or mutmut on that module; surviving mutants reviewed |
| Q9 | Pre-commit gate: lint, type check, secret scan of staged files, commit message check | a team commits code | a test secret staged on purpose is blocked by the hook |
| Q10 | Independent review of risky changes by someone other than the author | always | the review record names a reviewer for each change to authentication, payments, data or deployment |
| Q11 | Technical debt listed with an owner; no TODO on a live path without a ticket | always | grep TODO and FIXME in source; each one on a live path has a ticket |
| Q12 | API documentation matches the running API | public API | call three documented endpoints; the responses match the specification |

### L. Legal and privacy

Detail for each item is in `my-prelaunch-audit`, section Legal and compliance exposure, unless a row says otherwise. Legal review by a lawyer is an owner step before launch.

| # | Item | Applies when | How to verify |
|---|---|---|---|
| L1 | Privacy notice in each published language, linked from forms and the footer; covers purpose, basis, retention, rights, transfers abroad and a complaints route | Data or Form | read both language versions against the list in the detail section |
| L2 | Terms of use in each language: governing law, liability limits, acceptable use | always | read both versions; owner's lawyer review recorded |
| L3 | Cookies and storage: none set before consent where consent is required; the cookie notice lists what is set | any cookie or storage | fresh browser profile: list cookies and storage on first load and after accept and reject; the notice matches |
| L4 | A site that says it sets no cookies sets none | the notice says no cookies | fresh profile, first load and one page visit: zero cookies in the browser |
| L5 | No third-party request or tracker before consent where consent is required | any third-party script | fresh profile and network tab: no tracker request before consent |
| L6 | Marketing messages need a recorded opt-in; one-click unsubscribe; STOP honoured | Mail for marketing | the opt-in stores time and source; the unsubscribe link works without a login |
| L7 | Minimum age stated in the terms; the age decision recorded | Form, Login or Payments | terms state the minimum age; the owner's decision is recorded |
| L8 | Every claim on the page has a source: code or the owner's written word, kept on file | always | list each product, compliance, integration, number and customer claim with its source; unsourced claims removed |
| L9 | No personal e-mail, phone number, home address, identity number or personal biography in pages, source or repo unless the owner published it on purpose | always | grep the built output and the repo for the owner's known details and for e-mail and phone patterns; each hit has the owner's decision |
| L10 | Rights requests route works: access, correction, deletion, and a complaints route | Data | submit a test request; a person receives it. Detail: `my-prelaunch-audit`, UAE section, item 1 |
| L11 | Retention in the notice matches the real deletion process | the notice states a retention period | run the deletion on test data; confirm removal. Owner operates it after launch |

### U. UAE

Applies to every UAE-first launch. Each point is verified against the official source, dated in the report. Detail: `my-prelaunch-audit`, section UAE compliance, by item number.

| # | Item | Applies when | How to verify |
|---|---|---|---|
| U1 | Personal data: lawful basis, purpose limits and rights stated against the UAE data protection law | Data or Form | detail item 1; check the official text (u.ae or the UAE Data Office) and record the date |
| U2 | Transfers outside the UAE: each processor abroad named by function, and the notice says so | Data with a processor abroad | list processors and their locations; compare with the notice; detail item 1 |
| U3 | Breach notification process written, with a named owner | Data | the written process exists and the notice describes it |
| U4 | Arabic wording reviewed by a native reader, or by a documented independent review with the review type recorded | Arabic published | the review record exists, with the reviewer type and date |
| U5 | VAT: 5 percent rate, tax invoices with the registration number, calculation on the server | prices or invoices produced | create a test invoice; the tax is recomputed on the server; detail item 3 |
| U6 | Corporate tax figures and reports are FTA-ready | tax figures shown or produced | detail item 4 |
| U7 | E-invoicing claims match what the product does; no accreditation claim unless true | invoicing or e-invoicing claimed | trace each claim to code and a dated official source; detail item 5 |
| U8 | WPS: any payroll claim traced to a valid, current salary file | payroll claimed | generate a test file; validate it against the current specification; detail item 6 |
| U9 | Marketing messages and sender identity meet the TDRA rules | Mail for marketing or SMS | detail item 7 |
| U10 | Licence position confirmed for payments, lending, wallets, insurance or crypto | payments or lending features | a written position from the owner; detail item 8 |
| U11 | Content and cybercrime rules: a moderation and reporting path for user content | user-generated content | the report route works; detail item 9 |
| U12 | Consumer protection: prices, refund and cancellation terms clear; advertising claims evidenced | sells anything or shows prices | the terms state refund and cancellation; detail item 10 |
| U13 | Official UAE sources checked and cited with dates in the report | UAE-first launch | each UAE point links to u.ae or the authority's site with a date; nothing from memory |

### R. Release and launch day

| # | Item | Applies when | How to verify |
|---|---|---|---|
| R1 | Domain registrar: auto-renew on, transfer lock on, two-step sign-in on, registrant details correct, DNSSEC on where the registry supports it | always | owner or tester reads the registrar settings and records the date. Owner step |
| R2 | DNS holds only records for services in use; no dangling records to removed services | always | list DNS records; each maps to a service in use |
| R3 | Preview and staging hold no live data and do not send to the live inbox | a preview or staging address exists | submit from the preview: the message goes to a test inbox only |
| R4 | Deploy plan written before release: changes, approver, rollback step | always | a written plan exists and was reviewed before the release |
| R5 | Rollback tested: the previous release restores in one step within the stated time | always | restore the previous release on staging; record the time |
| R6 | Feature flags default off for new risky features; flag-off path tested; old flags removed | feature flags used | toggle each flag off on staging: the page still works; each flag has an owner and a removal date |
| R7 | Release note and version tag | always | the tag exists; the note lists changes and known issues |
| R8 | No production deploy on a Friday unless trivially reversible | always | release date checked against the calendar; any exception written down |
| R9 | Mobile store rules and privacy labels checked before submission | App | read the store's current review guidelines and data labels; answers match real data use |
| R10 | Launch switch set on only after every FAIL is closed and the owner has signed off | always | the switch value and report date recorded together |
| R11 | Launch day: headers, HSTS, 404 page and indexing switch checked on the live address | launch day | repeat B4, S14, X2 and X3 against the live address; record results |
| R12 | Launch day: redirects from every alternate address to the main address, same path, status 301 | two or more domains, launch day | curl -sI each alternate: 301 and Location equals the main address plus path |
| R13 | Launch day: smoke test of the main flow on the live address; zero console and network errors | launch day | run the end-to-end script against the live address; list any error |
| R14 | Launch day: a real test submission reaches the inbox, then the test data is removed | Form, launch day | submit; check the inbox; remove the test record and message |
| R15 | Launch day: search consoles verified and the sitemap submitted | public pages, launch day | verification page shows verified; sitemap status shows no errors |
| R16 | Launch day: uptime monitor and error tracker receive live signals | launch day | a monitor shows the home page; a forced check failure alerts the owner; a test error appears in the tracker, then the trigger is removed |
| R17 | Launch day: first 24 hours watched; the person who can roll back is named | launch day | the watcher and the rollback trigger are written in the report |

## After the run

1. Save the report in the repo's docs folder with the date in its name, for example `docs/launch/CHECKLIST-<date>.md`.
2. Log the result in the project's ledger or handover, if it has one: the verdict, the open FAIL and NOT VERIFIED items, and the owner's decisions.
3. After go-live, run group R's launch-day items on the live domain, and record the results in the same report.
4. A READY verdict is not a go-ahead. Going live is the owner's decision, given in his own words. Repeat the full run after any big change.
