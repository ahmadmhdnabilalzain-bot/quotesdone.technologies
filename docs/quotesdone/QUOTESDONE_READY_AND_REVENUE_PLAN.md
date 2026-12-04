# QuotesDone: plan to first revenue and to a clean, launch-ready platform

Written 4 December 2026 by the lead session for the owner's local session.
Repository: `ahmadmhdnabilalzain-bot/quotesdone` (`main` at d76463a when audited).
Paste this whole file into the local session. It is self-contained.

## 0. How to use this file (rules for the session that executes it)

1. Work top to bottom. One slice = one branch = one pull request. Do not start a
   slice before the previous one is merged, deployed and read back.
2. The owner does no manual work. Everything below is done through the repo's
   own workflows (`checks.yml`, `deploy-functions.yml` with inputs `target` and
   `slugs`, `apply-sql.yml` with `file`, `seat=ceo`, `apply=true`) and the
   service APIs whose credentials already exist as edge secrets. Where a login
   in a browser is unavoidable, the owner signs in and you drive; he types only
   the password or code.
3. Never print, log or commit a secret, a phone number or a personal e-mail
   address. Refer to secrets by key name.
4. Tests first for logic. Compare check failures against `main`'s known list,
   never against zero. Never weaken a check, a brake or a test to go green.
5. Commit subjects start `ceo: ` with a body line `Assigned: ceo`. Pin new CI
   actions to commit SHAs.
6. Every production step is logged in the repo ledger with its evidence (run
   id, verdict line, read-back). Stop at the first step whose result is not the
   expected one, fix, then continue.
7. Spawn parallel Haiku agents for audits and mechanical work; use a stronger
   model for money, auth and database changes; an independent reviewer reads
   every diff that touches payments, sign-in, outreach or legal text.
8. Arabic that changes is machine-reviewed (independent agent plus the Dualkit
   rules) and the review list is recorded by this local session.
9. Rulings recorded in the `quotesdone` ledger stay in force unless this file
   says otherwise. Several are changed here, on the owner's instruction of
   4 December 2026 ("the plan must not depend on me; focus on making the app
   profitable, really soon"): see D1 to D3 in section 2. Log them as such.

## 1. Where the platform stands (measured 4 December 2026)

Read-only production queries and five independent code audits.

| Fact | Figure |
|---|---|
| Customers | 2 (both waiting for HVAC since 10 November, never notified) |
| Inquiries / quotes in the live tables | 0 / 0 |
| Registered, approved suppliers | 3, spread over 9 trades, one each |
| Trades open to customers | 0 of 223 (a trade opens at 10 verified suppliers) |
| Supplier leads on file | 20,275 |
| Leads with a checked e-mail, never invited | 2,951 |
| Leads with a WhatsApp number | about 1,270 |
| Invitations ever sent | 392 (since July); 2 clicks; 3 registrations |
| Invitation sending | stopped by the bounce brake since 27 November |
| Scheduled duties | about 165, each firing every 5 minutes |
| Function and agent runs, last 7 days | about 30,000 |
| AI gateway calls, last 7 days | 1,397 failed, 889 succeeded |
| AI cost since 8 September | about AED 736 in total |
| Live payments | held (`stripe_live_hold` is not `off`); live and test keys both present |
| Reveal fee | 3% of the quote, no cap, no minimum |

Reading: the product is built far beyond its market. Cost is not the problem.
Nothing can earn until a trade has suppliers and a customer has a request in
it, and today the rules make that impossible: a customer cannot post into a
closed trade, and a supplier is invited to a platform with no requests.

## 2. Strategy: how the first dirham is earned

Benchmark: every marketplace that got past this point (Thumbtack, Uber in a new
city, Faire) opened one narrow market, brought the supply to the first real
jobs by hand-quality automation, and widened only after that market worked.

**The move: recruit suppliers with real requests, not with an invitation to
register.** A supplier ignores "join our platform" (97% of delivered
invitations got no reply) and answers "a customer in Dubai needs 12 split
units installed, reply with your price". The platform already has quoting by
e-mail (`quote_by_email`), anonymous quote extraction and a claim-in-place
registration. The plan connects them.

Decisions taken by the lead under the owner's instruction (log each):

- **D1. The December goal is supply: 10 verified suppliers per category by
  31 December 2026** (owner, 4 December). Section 2A defines "category", the
  arithmetic and the method. Until it is met, every seat's first duty is that
  number. "Focus trades" below means the trades of the wave being worked.
- **D2. A trade opens on demand, not at 10 suppliers.** Replace "closed until
  10 verified suppliers" in the three focus trades with: the request is
  accepted at once; the platform then sources quotes from the lead pool for
  that trade and emirate; the customer is told quotes arrive within 3 working
  days; the reveal stays locked until at least 2 complete quotes exist and the
  winning supplier is verified. The 10-supplier rule stays for all other
  trades. (Changes the ruling behind `trade_opening_rule`.)
- **D3. Outreach messages may carry a link.** The no-link ruling (1301 in that
  ledger) was made for inbox placement. Test it instead of assuming it: the
  existing variant machinery (`invite_variant`) runs link against no-link on
  the job-led message, and the bounce brake and placement checks decide. The
  link is a per-lead claim link (`claim_token`), which also removes the
  "must sign in with the exact invited address" dead end.

What stays as it is: anonymity before payment, the 3% fee, suppliers free for
the first 1,000, the bounce brake and suppression rules, opt-in before any
WhatsApp marketing message, no AI spending ceiling (owner, 4 December: abuse
prevention instead, slice 3).

Targets beyond December, measured weekly from the funnel view:

| By | Target |
|---|---|
| 31 December | Section 2A: 10 verified suppliers in every wave 1 and wave 2 trade |
| Mid January | First paid reveal in live mode; wave 3 trades at 10 |
| End January | 20 requests a week; reveal rate measured; wave 4 sourced and opening |

These are targets, not forecasts. Nothing here has been proven on real traffic.

## 2A. The December supplier sprint: 10 verified suppliers per category by 31 December

### What "category" can mean, and what is reachable

Measured 4 December: the taxonomy has 223 trades in 12 groups. Leads exist for
140 trades; 83 trades have no lead at all. 36 trades have a pool of 100 or
more leads, 29 have 30 or more checked e-mail addresses. Three suppliers are
verified today.

| Reading of "10 per category" | Suppliers needed | Verdict |
|---|---|---|
| 12 groups | 120 | The floor. Must be met. |
| The 36 trades with a real pool (waves 1 and 2) | 360 | The December target. Hard, reachable only if conversion rises from 1% to about 5% and all channels below run |
| All 140 trades that have leads (wave 3) | 1,400 | Not reachable by 31 December with 27 days and one warmed sending domain; target mid January |
| All 223 trades (wave 4) | 2,230 | 83 trades have nobody to invite yet; sourcing runs in December, opening follows in January |

The lead will not promise 2,230 by 31 December: the arithmetic below does not
allow it and saying otherwise would be false. The plan commits to the 12-group
floor, aims at 360, and builds the machine so that waves 3 and 4 follow
without new work.

### The arithmetic the seats work to (shown daily in the funnel view)

verified suppliers = companies reached x share who start x share who finish.
Today: 201 delivered, 2 started, 2 finished: 1% and 100%. At 1%, 360 suppliers
need 36,000 delivered messages; the pool of checked addresses is 2,951 and one
young domain can safely send a few hundred a day. So volume alone cannot do
it. Conversion and channels must change:

| Lever | From | To | How |
|---|---|---|---|
| Start rate per company reached | 1% | 5% or more | Claim link, founding offer, three touches on two channels, a reason to act now |
| Finish rate once started | high but slow | same, in 3 minutes | Three-step registration, verification without waiting for a person |
| Companies reachable | 2,951 checked | 9,000 or more | Check the other 16,000 addresses with the platform's own checks; add phone and inbound channels |
| Touches per company | 1 e-mail, 2 reminders | 3 e-mails plus 1 other channel | Sequence below |

At 9,000 companies reached and 5%, the result is about 450: enough for 360
only if they fall in the right trades, which is why allocation is by trade.

### Waves

- **Wave 1 (start day 1):** the trade with the largest ready pool in each of
  the 12 groups. Meeting it meets the 12-group floor.
- **Wave 2 (start day 4):** the remaining trades with a pool of 100 or more.
- **Wave 3 (start when a wave 2 trade reaches 10, capacity freed):** every
  other trade with leads.
- **Wave 4:** the 83 trades without leads: sourcing only, in December.
A trade leaves the active set the day it has 10 verified suppliers, and its
sending capacity moves to the next trade. The CEO seat reallocates daily from
the funnel view; no one asks the owner.

### The method (built in this order; S1 to S6 are the first week of work)

**S1. A claim link and a three-step registration (day 1 to 3).** Every lead
gets a personal link (`claim_token` exists). Step 1: the link opens the
company's own pre-filled listing (name, trades, emirate from the lead) and
sends a code to the listed e-mail. Step 2: enter the code, accept the supplier
agreement. Step 3: upload the trade licence from the phone camera or a file.
Done. Mobile code, WhatsApp answer, company profile, catalogue and the
detailed services confirmation move to after approval and are asked for one
at a time later. Must work on a phone in under 3 minutes: test it with a
stopwatch on a throttled connection.

**S2. Verification with no waiting (day 2 to 4).** Approve at once when the
licence is read with confidence, is in date, and its name matches the listing
(the rule exists; auto-approval is on). On doubt: a second read, then a check
against the public licence registry of the issuing authority where one is
officially offered (check the UAE National Economic Register and each
authority's own site and terms before using them; never scrape against
terms). Still undecided: one automatic request for a clearer photo; never a
silent "pending". Count and publish the share approved within 10 minutes;
target 90%.

**S3. A reason to act now: founding suppliers (day 1).** The first 10 verified
suppliers in each trade are "Founding suppliers": a permanent badge on their
anonymous profile and their revealed profile, first position in matching in
that trade for 12 months, and no annual fee until 31 December 2028 (the
platform already has `founding_rank`; today's offer is free for the first
1,000 only). The invitation shows the live count: "7 of 10 founding places
left in Flooring, Dubai". True scarcity, costs nothing today. Lead's decision
on the owner's instruction; log it. The supplier agreement and the pricing
page must say the same thing: reissue them as a new version through the
proper flow.

**S4. The message sequence (day 2 onward).** Per company, in its trades:
1. Day 0, e-mail: what QuotesDone is in two lines, the founding offer with the
   live count, the claim link, unsubscribe. Sent from the supplier mailbox,
   10:00 Dubai time on working days.
2. Day 2, e-mail to those who did not open or click: a different subject, the
   same link, one line on what a request looks like in their trade.
3. Day 5, e-mail: "places left" update; last message unless they act.
4. Any reply is answered by the sales-engineer seat within the hour, on the
   channel it came from. A reply with a licence attached starts the account.
Wording is tested by the variant machinery, one change at a time. Subject
lines carry no tricks; identity, purpose and unsubscribe are always present.

**S5. More companies reachable (day 1 onward, runs all month).**
- Check the 16,000 unchecked addresses with the platform's own checks (syntax,
  domain mail records, the existing `lead_email_check`, role-address rules).
  Send only to addresses that pass. No paid verifier.
- Sending capacity: keep the brake exactly as it is; raise the daily cap by
  the existing ramp only while bounces stay under it; add the second sending
  lane (its own subdomain, already prepared) once its domain is verified, and
  warm it by the same ramp. Never buy lists, never rotate domains to dodge
  filters.
- Lead sourcing for thin and empty trades: run the existing sourcing pipeline
  only inside the daily budget the owner already configured
  (`lead_sourcing_daily_serper_usd`); if that setting is zero or absent, use
  free official sources only (free-zone and chamber member directories whose
  terms allow it) and say so in the weekly page. No new spending.

**S6. The second channel (day 3 onward).**
- WhatsApp, started by the supplier: every e-mail and the claim page carry a
  "message us on WhatsApp" link. A supplier who writes first has opened a
  conversation; the seat answers there and sends the claim link. No
  unsolicited WhatsApp marketing; the provider's policy and the opt-in rule
  stay.
- Phone, only if the rules allow: about 4,970 leads have a published business
  number. Before any call, the session reads the current TDRA telemarketing
  rules and the Do Not Call Registry requirements on the official pages and
  writes down what a licensed company may do. If business-to-business calls to
  published business numbers are permitted on those terms, build a short,
  honest call through the existing telephony account: it says at once that it
  is an automated call from QuotesDone, gives the founding offer in 20
  seconds, and offers to send the link by SMS or e-mail; allowed hours only,
  one attempt, registry checked, opt-out honoured for good. If the rules
  require a licence or consent the company does not have, this channel stays
  off and the weekly page says so. The lead has NOT verified these rules.
- Inbound: a "Supply this trade" page for every wave 1 and 2 trade with the
  live founding count and the same three-step flow; linked from every service
  page, the sitemap, and the social accounts (three posts a week per group).
- Referral: an approved supplier gets a personal link; each referred company
  that is verified in a different trade moves the referrer up in matching for
  a month. Costs nothing.

**S7. Rescue everyone who starts (day 3).** Nudges at 1 hour, 1 day and 3 days
for anyone who opened the link and did not finish, each naming the one step
left. Any registration error opens a finding that the engineer loop must fix
the same day.

**S8. Keep them (from the first approval).** A verified supplier with no
request loses interest. Each one gets, within a day: a welcome that says what
happens next, their founding badge, and one question that improves matching
(one a week after that). Slice 4 (requests sourced into quotes) and slice 5
(demand) start as soon as the first trades reach 10, so founding suppliers see
real requests in January.

### Stop conditions and honesty

- If bounces or complaints trip the brake, sending stops as it does today and
  the sprint slows; the brake is never loosened to make the date.
- The funnel view shows, per trade: reachable, sent, delivered, opened,
  clicked, started, finished, verified, and "needed per day to reach 10 by
  31 December". The weekly page to the owner states plainly which trades will
  and will not make it.
- Done when: every wave 1 trade has 10 verified suppliers (the 12-group
  floor), and as many wave 2 trades as the arithmetic allowed, with the real
  conversion figures recorded so January's plan rests on evidence.

## 3. Slices, in order

Each slice lists: what, why, done-when. Sizes: S under a day, M one to three
days, L up to a week of session time.

### Slice 0. Stop the bleeding (S)

0.1 **Model routes.** About 750 "all models failed" errors and 577 "circuit
open" refusals in 7 days come from routes that still name non-Anthropic models
(`openai/gpt-6-luna-pro`, `:online` variants, `google/gemini-*`,
`qwen/*`) after OpenRouter was removed on 1 December. Marketing duties and the
public site's model calls are failing now. Move every route in the database
route table and every literal in code to current Anthropic model IDs (check
the IDs against Anthropic's documentation, do not trust memory): cheapest model
for classification and routine duties, mid model for customer-facing replies
and document reading, strongest only for the few planning calls. One module
holds the model IDs; the repo has two spellings of one model today.
Done when: 24 hours of logs show gateway failures under 2% and no call names a
non-Anthropic model.

0.2 **Merge batch 2** (pull request #2109, already reviewed by the lead; the
lead session is doing this now; skip if `main` already contains it).

0.3 **The two waiting customers.** Both asked for HVAC on 10 November and were
never told anything. They become the first two requests of slice 4.

### Slice 1. Agents that cost nothing when there is nothing to do (M)

About 165 `seat_duty:*` cron jobs fire every 5 minutes whether or not there is
work (the repo's own note calls them "nearly all no-ops"), on a platform with zero inquiries; `agent_runs` and `os_audit_log` hold
760,000 rows each.

1.1 **Event-driven duties.** Each duty gets a cheap SQL precondition ("is there
anything in my queue?") evaluated before any function or model is called.
Replace the 165 jobs with one dispatcher that runs every minute, evaluates
preconditions in one query and invokes only duties with work. Duties that are
calendar-based (month close, year end) run on their calendar, not every
5 minutes.
1.2 **Park what has no subject yet.** Accountant duties about disputes,
renewals, subscriptions, year-end, and CEO duties about pricing evidence,
experiments and break-even, are switched off by a setting until the first paid
reveal exists; a rule switches them on automatically at that event. Nothing is
deleted.
1.3 **No agent reviewing an agent without a subject.** `internal_judgement`,
`knowledge_validation` and `seat_deliberation_*` are the largest cost classes
(about AED 76 of the last 30 days' AED 150). Keep one independent review only
where output leaves the company (customer and supplier messages, money
decisions). Exams, recall drills and self-reviews run weekly, not every
5 minutes.
1.4 **Prompt caching and batching.** The company context and knowledge blocks
are large and static: mark them cacheable in every call; send non-urgent work
(lead enrichment, document re-reads, summaries) through the batch interface.
1.5 **Each seat gets one number that is revenue.** Sales engineer: verified
suppliers in focus trades and quotes per request. Marketing: requests posted.
Customer support: time to first answer. Accountant: reveals reconciled. CEO:
paid reveals per week. The daily CEO report shows those five numbers and
nothing else; duties that move none of them stay parked.
1.6 **Reasoning effort by class.** Every class runs at high effort, routine
Haiku work included (ledger 1747 in that repo). Set low for classification and
no-decision duties, medium for replies, high only for decisions about money,
verification and the weekly plan. Measure cost and answer quality before and
after on a fixed sample.
1.7 **Stop stuffing the brief.** Each chat reply carries a company brief of 21
to 40 thousand tokens and a knowledge brief of about 65 thousand. Keep a short
fixed brief (cached) and retrieve only the passages the question needs. Simple
chat turns (greeting, status, FAQ misses) go to the cheapest model; the mid
model only when the turn needs reasoning about a request or a quote.
1.8 **Tool loops on the Anthropic path.** Multi-turn tool calls are refused in
`ai_gateway/anthropic_direct.ts` since 1 December, so any agent that needs
tools cannot finish. Implement the provider's documented way to continue a
tool conversation (read the current documentation), with an iteration cap.
1.9 **No model changes itself.** `model_autoswitch_daily` once promoted a class
to the strongest model because of its own timeouts. Switch it off; model
assignment changes only by a reviewed commit.
1.10 **One roster.** The registry lists 176 roles as active; six seats run and
60 of 90 mapped roles have never run. Delete the paper roles from the active
registry and the knowledge the seats read, so agents stop reasoning about
colleagues who do not exist.
1.11 **Go-live switches become rules.** `invite_enabled`,
`supplier_outreach_golive`, `wa_supplier_invite_golive`, `marketing_golive`
and `ceo_growth_act_golive` wait for a founder's word today. Each becomes a
written rule with evidence (placement verdict age, bounce rate, brake state,
template approval), evaluated daily and recorded; the owner's instruction of
4 December is the authority. `meta_autospend_golive` is excluded: it spends
money and stays off.
1.12 **Retention for logs.** `agent_runs`, `os_audit_log`, `edge_health_probe`,
`llm_attempt`: keep 30 days of detail, roll older rows into daily counts.
Done when: cron invocations per day fall by at least 90%, every remaining duty
has a precondition test, and the five-number report is delivered daily.

### Slice 2. See the funnel (S)

2.1 One SQL view and one daily e-mail to the management inbox: for suppliers,
pool, checked, invited, delivered, replied, clicked, started, code verified,
licence read, submitted, approved, first quote; for customers, visits, sign-up
started, sign-up done, request started, request posted, quoted (1, 2, 3+),
revealed, paid, refunded; by trade and emirate.
2.2 Product events for the customer steps that are not in the database today
(visit, sign-up start, request start and each drop-off), first-party, no
third-party script. Turn on the existing page analytics switch.
2.3 `ai_cost_log` gains caller and subject columns so spend can be traced to
who caused it (needed by slice 3).
Done when: the view reproduces the figures in section 1 and the e-mail arrives
on two consecutive days.

### Slice 3. Abuse prevention instead of a spending ceiling (M)

Principle: limit by who is calling and what they are doing, never by total
spend; a real customer is never cut off.

3.1 **Caller address.** Take the client address only from the platform's
trusted header, never from the leftmost forwarded-for entry; one shared helper;
verify against Supabase's current documentation which header is trustworthy.
3.2 **Website chat (anonymous).** Server-side cap on history by turns and
tokens; client-supplied history ignored once a stored conversation exists; no
model call after the visitor cap is reached (a fixed reply with the contact
form); limiter fails closed with a polite refusal at status 200.
3.3 **Inbound e-mail.** No attachment reaches a model unless the sender is a
verified customer, a verified supplier or a lead that was sent a request; a
per-sender daily budget before any read.
3.4 **Social comments.** A per-author and per-page budget before the model
call; duplicate comments by content, not only by message id.
3.5 **Signed-in actions.** Per-account budgets on every action that calls a
model (assist, onboarding extract, catalogue ingest, quote comparison),
sized at ten times real use; the rate check runs before the model call.
3.6 **Gateway.** A rate key is mandatory on every paid route; limiter errors
fail closed; the second-ask calls in WhatsApp carry the sender's key; one
inbound message can trigger at most a fixed number of model calls.
3.7 **Detection.** A daily rule flags any caller above ten times the median of
its class and writes one finding with the evidence; nothing is blocked by
total spend.
3.8 **Injected instructions.** Inbound e-mail, WhatsApp and chat text that the
classifier flags as an injection attempt is answered today all the same. A
flagged message gets a fixed reply and a hold, never a model-written answer,
and can never trigger a tool or a data change.
3.9 Read the ten public functions the audit did not reach (`doc_extract`,
`drawing_boq`, `drawing_redact`, `extract_text`, `license_extract`,
`quote_extract`, `embed_ml`, `email_triage`, `public_site`, `customer_portal`)
and apply the same rules.
Done when: a test per path proves the cap, an attack script against a preview
build cannot exceed the per-caller budget, and a normal customer journey never
meets a limit.

### Slice 4. Supply by real requests (L): the revenue engine

4.1 **Accept the request (D2).** In the three focus trades a customer can post
at once. Copy states the truth: "We are collecting quotes for you; expect them
within 3 working days." The two HVAC customers are notified first.
4.2 **Job-led sourcing.** For each request the sales-engineer seat picks up to
30 leads for that trade and emirate, ranked by checked e-mail, rating, review
count and distance, excluding suppressed and bounced addresses, and sends each
one message: the anonymised request summary, the reply-by date, "reply to this
e-mail with your quotation (PDF or text) or use this link", and the claim
link. From the supplier mailbox, with unsubscribe, inside the existing daily
cap and brake. One follow-up after 2 working days, then stop.
4.3 **A reply is a quote and the start of an account.** `quote_by_email`
already reads a verified sender's quote. Extend it: a reply from a lead that
was sent this request is accepted as a draft quote, the lead is created as an
unverified supplier in place, and the supplier receives one message: "your
quote is in; the customer can see it anonymously; to be chosen, confirm your
trade licence here (2 minutes)". The quote counts toward comparison; the
reveal of that supplier stays locked until verification passes.
4.4 **Registration in three steps for a claimed lead.** Claim link, e-mail
code, licence upload. Company, trade and emirate are pre-filled from the lead.
Mobile code, WhatsApp answer, company profile and the services confirmation
move to after the first quote. One trade list (the taxonomy) everywhere; the
16-item list and the old 223-code text are removed.
4.5 **Verification without a person.** Second model read on doubt (exists);
add the licence authority's public lookup where one is offered (check each
authority's official site; do not scrape against terms); anything still
undecided after both reads gets one automatic request to the supplier for a
clearer document, and only then a queue item. Alert on any pending older than
one working day.
4.6 **Restart cold invitations, safely.** Only the 2,951 checked addresses,
focus trades first; the message leads with real demand ("N requests in your
trade this week") once that is true, and before that with the free first
1,000 places. The brake stays exactly as it is. Verify the remaining 16,000
addresses with the checks the platform already has (syntax, MX, the existing
`lead_email_check`) before they are ever queued; no paid verifier.
4.7 **WhatsApp, with consent.** Submit the supplier request-notification
template for approval through the provider's API with the existing
credentials. Use it only for suppliers who opted in (registration asks) and
for replies inside an open conversation. No cold WhatsApp marketing. Check the
current TDRA and provider rules on the official pages before sending.
4.8 **Abandonment recovery.** Nudges at 1 hour and 1 day for started but
unfinished registrations and for unfinished customer requests (the duty
exists; wire it to the funnel events).
Done when: a real request in a focus trade produces at least 2 quotes from
leads without any human action, and a lead who replied can finish
verification in under 5 minutes on a phone.

### Slice 5. Demand (M)

5.1 **Less friction before the first request.** Today a buyer must give name,
date of birth, a verified mobile and accept the Terms before posting. Move the
mobile number to the reveal step; ask the date of birth only if the law
requires it for a business buyer (check the official source; the minimum-age
clause goes into the next Terms version either way); let a visitor describe
the job first and create the account at "send".
5.2 **Search pages that answer the buyer.** The 96 service-by-location pages
exist; for the three focus trades add real content (what a quote should
include, typical lead times, what the platform checks), structured data, and
both calls to action: "get quotes" and "supply this trade". Titles and
descriptions within length; the layout shift on the Arabic contact page
fixed. Use the SEO skills; measure in Search Console.
5.3 **Supplier landing pages** per focus trade and emirate, linked from the
service pages and the sitemap.
5.4 **Organic social through the connected accounts** (Postiz): three posts a
week per focus trade, written from real anonymised requests once they exist,
never invented figures. No paid advertising: `meta_autospend_golive` stays off
until the owner says otherwise, because that spends money.
5.5 **Every supplier is a customer.** Contractors and fit-out firms buy
materials: after a supplier's first quote, one message offers the buying side
("need prices for materials? post a request"). This is the cheapest demand the
platform has.
5.6 **Request again** and the "second quote arrived" e-mail: verify both work
end to end and switch them on.
Done when: the funnel view shows visit to request-posted conversion and it is
improving week on week; ten requests a week in focus trades.

### Slice 6. Take money (S to M)

6.1 **Rehearse in test mode** with the existing test keys: request, two
quotes, comparison, payment, webhook, unlock, invoice PDF, refund, dispute,
replayed webhook, expired session, double payment. Add the missing sandbox
webhook event through the Stripe API.
6.2 **Restricted live key.** Derive the permission list from the code, create
the restricted key through the Stripe API if the present key allows it; if it
does not, the owner signs in to Stripe once while the session drives.
6.3 **Open live payments.** When 6.1 passes twice in a row and the first real
request has two complete quotes, set `stripe_live_hold` to `off` through
`apply-sql.yml`, record it, and watch the first payment end to end. The
owner's instruction of 4 December is the authority for this; log it.
6.4 **Minimum fee.** The card cost has a fixed part of about AED 1; below a
quote of about AED 36 a reveal loses money. Set a minimum reveal fee of AED 25
(lead's call; one setting), shown before the customer pays.
6.5 **One source for the fee.** "3%" is hard-coded in the Stripe product name
and in portal text; read it from `pricing_config`.
6.6 **Tax.** The invoices say the company is not registered for VAT. Add a
duty that tracks taxable turnover against the mandatory registration threshold
published by the Federal Tax Authority (verify the figure on tax.gov.ae) and
raises one finding at 80% of it. Have the "no card surcharge" basis cited in
`reveal_fee.ts` checked against the official text.
6.7 **Supplier annual fee.** Leave the charge unbuilt until 60 days before its
start date; note it in the backlog.
Done when: one live reveal is paid, unlocked, invoiced and reconciled with no
human step.

### Slice 7. Code clean-up (M, runs in parallel by a second agent, never on files another slice is editing)

Measured findings, in order of payoff:

| # | Finding | Fix |
|---|---|---|
| 1 | JSON response helper defined 99 times; inline CORS in 44 function files | One `_shared/http.ts`; an origin allowlist instead of `*` where the caller is a browser |
| 2 | Phone normaliser written twice beside a shared one; emirate detection three times | Route all through `_shared` |
| 3 | `createClient` in about 83 files; the service key read directly 99 times | One client factory |
| 4 | Rate limiting re-implemented per function | The one limiter from slice 3 |
| 5 | `inquiry_intake/handle.ts` (1,012 lines) and `ai_gateway/handle.ts` (939) are single functions | Split by step; tests first |
| 6 | Portal screens of 680 to 980 lines with up to 31 state hooks | Extract hooks and sections |
| 7 | 199 literal `quotesdone.com` in code | One origin constant (mail addresses stay) |
| 8 | Raw exception text returned by `customer_documents`, `cad_convert`, `ceo_agent/coverage` | Fixed message plus request id |
| 9 | 293 `as any` in functions, 81 `any` lines in `src`, about 75 empty catches | Remove in the files touched by slices 3 to 6 first |
| 10 | Two test files for the Stripe webhook, three for the reveal fee | Contract tests before slice 6 goes live |
| 11 | No formatter, complexity limit, duplicate or dead-code check | Biome (or the repo's oxlint) with a complexity limit, jscpd, knip; baseline first, then a ratchet that only goes down |
| 12 | About a third of the checks read source text instead of behaviour | Replace as the code they pin is touched |
| 13 | 2,074 documentation files, 232 archived scripts, a `retired/` checks folder, 28 MB of dated reports | Move to an `archive` branch; keep in `main` only what a session needs |
| 14 | Personal memory files tracked in a public repository | Remove from the tree; make the repository private through the API (the owner said he would; the token may allow it; if not, he signs in once) |
| 15 | README and ARCHITECTURE describe a provider that is gone and `.com` as the main address | Rewrite from the code |
| 16 | 18 checks fail on `main` for want of network or database | Give CI a database (the repo's "safe replay has no database" gap) so the gate is zero failures, then make it required |

Done when: duplicate code under 2%, no file over 500 lines in the paths the
slices touched, zero known-failing checks, and every tool runs in CI.

### Slice 8. Reliability and security left from the launch audit (M)

8.1 Revoke the leaked legacy signing secret once 48 clean hours have passed
since the legacy keys were disabled (3 December, 20:12 UTC); then remove the
old names from Vercel and the code fallbacks.
8.2 Uptime monitor from outside (a Cloudflare Worker on the owner's account,
as built for MubinFlow) and error tracking that needs no new paid account:
the existing `error_events` table plus a daily digest.
8.3 Backup storage errors (400 on `backups/conversations`) fixed; one restore
rehearsed into a scratch project branch and timed; rollback of a function
deploy rehearsed.
8.4 Breach runbook, and the data-subject request path tested end to end.
8.5 Session tokens in browser storage with an inline-script policy: verify,
then move to cookies that scripts cannot read, or tighten the policy.
8.6 The shared internal secret with scope `*`: replace with per-function
credentials (the `internal_credential_audit` table exists).
8.7 Mail records for every sending domain confirmed from two resolvers; the
invitation lane's domain verified.
8.8 Run the `my-launch-checklist` again with six parallel auditors; fix every
fail; the verdict and the list of what stays unverified go in the ledger.

### Slice 9. The company runs itself (M): agents that act, decide and repair without the owner

Owner, 4 December: "I don't want to be involved in any kind of operation or
guidance or anything." Today the seats mostly observe, report and wait: go-live
switches wait for a founder, findings pile up (8,488 engineer findings, 1,036
CEO tasks on file) and nothing in production can change code. This slice gives
the seats authority, a loop that turns a number into an action, and hands that
can change the product. Build it right after slices 1 and 2; slices 3 to 8 are
then carried out through it where possible.

9.1 **One goal, written once.** A `company_goal` record: "paid reveals per
week, at a positive margin, without breaking the hard limits in 9.3". The five
seat numbers of 1.5 are its inputs. No seat asks anyone what to work on: each
morning the CEO seat ranks the gaps between targets (section 2) and the funnel
view, and issues at most three orders to the seats. Orders that do not name
the number they move are refused by the dispatcher.

9.2 **Authority matrix (a table in the database, enforced in code, not in a
prompt).** For every kind of action: which seat may do it alone, inside which
bounds, what evidence it must record, and how it is undone.

| Action | Seat | Bounds it may act within, alone |
|---|---|---|
| Invitation and sourcing volume | sales engineer | 0 up to the daily cap; the cap itself moves by at most 25% a day and only while bounces stay under the brake |
| Message wording, subject, timing | marketing | Variants through the existing variant machinery; one change at a time; loser retired automatically after the sample size is reached |
| Open or close a trade or emirate | CEO | Open when the sourcing rule of slice 4 can be met; close automatically when the 3-working-day promise is missed twice |
| Supplier approval, hold, suspension | sales engineer | By the verification rule; suspension on evidence; every decision reversible and recorded |
| Customer answers, complaints | customer support | Answers from the brief; goodwill gestures that cost nothing |
| Refunds | accountant | Automatic when the published refund rule is met (supplier did not respond within the window); otherwise by the dispute ladder, decided by the CEO seat with the accountant as second reader. Per refund never more than the fee paid |
| Reveal fee and minimum fee | CEO | Within 2% to 5% and AED 15 to 50, one change per month, as a measured experiment with an automatic return to the previous value if reveals per request fall |
| Site copy, pages, SEO content | marketing | Through the engineer loop in 9.5; facts only from the fact register |
| Model routes and effort per class | IT engineer | Among current Anthropic models; cost and quality measured on the fixed sample before and after |
| Code, schema, configuration | IT engineer | Only through 9.5 |

Whatever is not in the table is not allowed. Adding a row is itself a code
change that goes through 9.5 with two independent reviewers.

9.3 **Hard limits no seat can cross (enforced by checks and database
constraints, tested).** No spending of money on anything: no advertising, no
paid tools, no top-ups. No message to a person who unsubscribed, bounced or
never opted in to that channel. No weakening or bypassing of a brake, a rate
limit, a test or a check. No change to who can see a supplier's identity
before payment. No change to the legal texts without a new version, an
independent review and the acceptance flow. No secret, phone number or
personal address in any output. No deletion of customer, supplier, payment or
audit data outside the retention rules. A seat that hits a limit records a
finding and tries another way; it never asks the owner.

9.4 **The improvement loop (how agents "find solutions").** Weekly, per
funnel step: the seat that owns the step reads its conversion, states one
hypothesis for the biggest drop, designs the smallest test (a variant, a
copy change, a rule change within its bounds), runs it on a fixed share of
traffic for a fixed sample, and records before, after and verdict in
`ceo_growth_action` (the table exists). Winners are kept, losers reverted,
both automatically. At most three experiments at once so results stay
readable. If a number does not move after three experiments on the same step,
the CEO seat must change the approach, not repeat it, and says so in the
weekly record.

9.5 **Hands: an engineer loop that can change the product.** A seat inside
the database cannot write code. Give the company a scheduled engineering
session (a Claude Code scheduled task on the owner's account, or the
repository's own workflow with the account's token; set it up once, the owner
signs in once if a token must be created). Every day it:
  1. reads the open findings and orders, picks the one that moves the goal
     most, and writes a failing test for it;
  2. makes the change on a branch, runs the whole gate, and has an
     independent agent review the diff;
  3. merges only when the gate is green and the reviewer agrees; deploys
     through the repo's workflows; reads the result back from production;
  4. watches error rate, gateway failures and the funnel for one hour and
     rolls back by itself if any worsens beyond a fixed threshold;
  5. writes what it did, the evidence and what it did not verify in the
     ledger.
Risk tiers decide how much proof a change needs. Low (copy, pages, duty
schedules, model routes): gate plus one reviewer. Medium (matching, outreach,
portal flows): gate, two reviewers, a rehearsal on a database branch. High
(sign-in, payments, row-level security, legal text, the authority matrix
itself): all of that plus a test-mode rehearsal end to end, a rollback
rehearsed before the deploy, and a 24-hour hold during which a second,
independent session can veto with a written reason. At most one high-tier
change a week. No human is in any tier.

9.6 **Self-repair.** The engineer seat's findings are closed by fixes, not by
reports: a finding older than 7 days without a linked change is an error the
CEO seat must resolve by ordering the fix or closing it with a reason.
Recurring errors (the gateway failures, the backup 400s) open one finding
each with a count, not one per occurrence. The outside uptime monitor of 8.2
triggers the engineer loop directly when the site, sign-in or payment path is
down.

9.7 **Money without a person.** Reveal payments, invoices and reconciliation
are automatic already. Refunds follow 9.2. Stripe payouts go to the bank on
Stripe's own schedule. The accountant seat keeps the books, tracks the VAT
threshold (6.6) and produces the monthly statement. The only acts that the
law reserves to the owner are in section 4; the seats prepare everything for
them so each takes him one signature.

9.8 **The owner sees, never steers.** One page a week to the management
inbox: paid reveals, revenue, suppliers verified, requests, the three
experiments and their verdicts, what the engineer loop shipped, what broke
and how it was repaired, and anything in section 4 coming due. No question in
it requires an answer. If he replies with an instruction it is logged and
followed; silence is never a blocker.

9.9 **A stop he can pull, and automatic stops he does not need to.** One
setting halts all outbound messages and all automatic deploys. The system
pulls it itself on: a complaint or bounce brake firing twice in a week, a
refund rate above 20% of reveals in a week, a payment-path failure, a
security finding of high severity, or spend on any paid service appearing at
all. After an automatic stop the engineer loop diagnoses, fixes, rehearses
and resumes, and the weekly page says what happened.

Done when: for 14 consecutive days the platform has sourced, invited,
verified, answered, experimented, deployed at least three changes and
repaired at least one fault with no human action, every action traceable to
a row in the authority matrix, and no hard limit crossed.

## 4. What truly cannot be done without the owner, and how each is avoided

| Item | Why | How the plan avoids waiting |
|---|---|---|
| A password or a two-step code on a third-party dashboard | The session must not type credentials | Use the API with the stored key first; only if that fails, the owner signs in once and the session drives |
| Meta or provider approval of a WhatsApp template | Decided by the provider | Submit by API on day 1; nothing in slices 4 to 6 depends on it |
| VAT registration | A legal act of the owner | Not needed below the threshold; the duty in 6.6 warns in time |
| Paid advertising, paid tools | Spends money | Not used anywhere in this plan |
| Company acts: VAT registration, the bank account, licence renewal, a trademark filing | The law requires the owner or a registered agent | The seats track every date and prepare each file; each act is one signature, announced a month ahead in the weekly page |
| One-time creation of a token for the engineer loop, if the API cannot create it | Credentials are his | Once, at set-up of slice 9 |
| A lawyer's reading of the legal texts and a native Arabic read | Professional services | Not a blocker for revenue; listed as a risk |

## 5. Risks, stated plainly

0. **Unsupervised agents changing a live product that takes money.** This is
   what the owner asked for and slice 9 builds it with bounds, tiers, automatic
   rollback and automatic stops, but no such system is proven until it has run.
   The 14-day test in slice 9 is the proof; until it passes, high-tier changes
   stay at one a week. A wrong autonomous decision that the bounds allow (a
   badly worded message, a poor experiment) will happen; the design limits its
   size and makes it reversible, it does not prevent it.
1. **Deliverability.** Outreach from a young domain to scraped addresses is
   the likeliest thing to fail. The brake protects the domain; job-led messages
   to a few dozen relevant leads per request are far safer than bulk
   invitations. If placement falls, sourcing slows; it must not be forced.
2. **Unsolicited messages.** B2B e-mail to published business addresses with
   identity, unsubscribe and suppression is the basis the platform already
   uses. It has not been checked by a lawyer. WhatsApp stays opt-in only.
3. **Quote quality from unregistered suppliers.** A reply by e-mail may be
   thin. The extraction and completeness checks exist; a quote that fails them
   is not shown.
4. **Two-sided timing.** Requests without quotes disappoint customers. The
   3-working-day promise must be measured from the first request, and the
   trade closed again automatically if it is missed twice.
5. **Everything here is unproven on real traffic.** The first ten requests
   are the experiment; read the funnel daily and change the plan from evidence.

## 6. Order of work in one line

Slice 0 today. Then the December sprint of section 2A (S1 to S8) with slice 2
(the funnel view) beside it: nothing else competes with it for the first
week. Slice 1.1, 1.2 and 1.11 (duties with work only, go-live rules) in the
same week because the sprint needs them. Slice 9 next, which carries the rest. Slice 3 before any
promotion. Slice 4 as soon as 0 to 2 are in. Slice 6.1 and 6.2 while 4 is
built. Slice 5 once quotes flow. Slice 6.3 at the first quoted request.
Slice 8 alongside, finished before any paid promotion.
