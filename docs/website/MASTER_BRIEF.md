# Quotes Done Technologies — Corporate Website & Brand Portfolio Master Brief

**Document type:** Product, brand, UX, visual direction, copywriting and implementation brief  
**Prepared for:** Claude Code / Claude implementation session  
**Company:** Quotes Done Technologies  
**Market starting point:** Dubai, United Arab Emirates  
**Products in current portfolio:** Sonobolt, QuotesDone, MubinFlow  
**Priority:** Transform the existing corporate website into a distinctive, premium technology-company experience without disrupting the three products or their existing applications.

---

## 0. Instruction to Claude — execute this brief

You are working on the **corporate website for Quotes Done Technologies**, the parent company behind several independent software products. This is not a request to redesign the Sonobolt, QuotesDone or MubinFlow applications themselves.

Your job is to inspect the existing website project in the current workspace, understand its working routes and assets, then redesign and implement the corporate website to the standard described below.

### Non-negotiable instructions

1. **Inspect before changing.** Identify the current framework, routes, components, assets, logo files, fonts, design tokens, responsive behaviour, analytics, forms, integrations, hosting assumptions and any existing working functionality. Read the relevant project documentation before implementation.
2. **Preserve the existing company logo.** The supplied company mark and established brand identity are the source of truth. Do not invent a replacement logo, redraw it, distort it, change its proportions or casually recolour it. Build the website's visual system around it. If the logo files are inconsistent, identify the best source asset and report the issue rather than improvising a new mark.
3. **Do not mistake QuotesDone the company for QuotesDone the product.** QuotesDone Technologies is the parent legal/company identity. QuotesDone is one product in the portfolio. The corporate website must make this distinction clear.
4. **Do not turn `quotesdone.com` into a generic company homepage.** It is already the customer-facing QuotesDone marketplace, with its own product explanation and user journeys. Keep it as a dedicated product destination. The corporate website should live on the existing parent-company domain/project. If the current corporate project is actually bound to `quotesdone.com`, stop before changing the information architecture and flag that the parent company needs its own separate domain.
5. **Keep standalone product sites and applications intact.** Sonobolt and QuotesDone retain their existing product domains, sign-in experiences, pricing, legal pages, customer/supplier flows and product-specific SEO. The parent site links to them. Do not merge their applications, authentication, databases or user journeys into the corporate site.
6. **MubinFlow is a product, not the corporate website.** Use the supplied repository and existing product notes as product context only. Do not import or modify the MubinFlow application as part of the corporate website redesign. Its own standalone marketing website can be considered later.
7. **Do not publish unverified product claims.** Inspect current product status before assigning labels such as Live, Private Preview, In Development or Coming Soon. MubinFlow must be labelled as in development/private preview unless the owner has explicitly confirmed that the public production release is ready. Never market planned functionality as already available.
8. **Do not invent proof.** No fake clients, testimonials, awards, customer logos, case studies, user counts, performance statistics, certifications, revenue claims, guarantees or regulator endorsements. Use real product screens and verified facts only.
9. **Do not use hype as a substitute for substance.** Avoid generic AI copy, exaggerated claims, “revolutionary”, “game-changing”, “cutting-edge”, “the future is here”, “world-class”, “next-generation” and similar empty language. Be confident, precise and specific.
10. **Use the existing stack unless there is a compelling technical reason not to.** Do not rewrite a stable project just to use a fashionable framework. Do not break forms, analytics, SEO, deployment, accessibility or any working integration.
11. **Build real responsive behaviour.** Desktop is the cinematic experience; mobile is a deliberate, fast, touch-first composition—not a squeezed desktop layout.
12. **Implement, do not merely describe.** Once the workspace and target are identified, proceed through the work in controlled phases. Do not stop after creating a design proposal. Make sensible decisions independently and record them. Ask the owner only when a missing decision materially blocks safe implementation, domain ownership, legal accuracy or a destructive change.

### Expected working method

- Phase A: inspect and report the current state, assets and constraints.
- Phase B: establish the brand/experience system and page architecture.
- Phase C: implement the homepage and portfolio/product pages.
- Phase D: implement responsive states, motion and interaction.
- Phase E: complete SEO, accessibility, performance and cross-browser QA.
- Phase F: provide a concise handover: changed files, implemented sections, decisions, test results, unresolved items and exact deployment steps.

Do not modify the three independent product applications while doing this work.

---

## 1. Business and brand strategy

### 1.1 What the company is

Quotes Done Technologies is a Dubai-based software company building focused digital products and smart business solutions. Its work is centred on identifying time-consuming, fragmented or repetitive processes and turning them into clearer software workflows.

The company should be presented as a **product-driven software company**, not primarily as a web-development agency, freelancer portfolio, outsourcing company or collection of unrelated startups.

The company creates and operates its own products. It may also develop tailored software and automation solutions for businesses, but this should remain a secondary capability—not the main identity of the homepage.

### 1.2 Recommended positioning

**Primary positioning statement**

> We build software that moves work forward.

**Supporting statement**

> Quotes Done Technologies creates focused software products and intelligent business systems that simplify complex workflows, reduce repetitive work and help people make better decisions.

**Short descriptor**

> Independent software products. Smarter ways to work.

**Company signature / footer line**

> Built around real problems. Designed for better work.

These are proposed corporate-level messages. Keep the existing approved company logo and use the exact registered company name in legal/footer contexts: **Quotes Done Technologies**.

### 1.3 The central idea

The company is not selling “apps”. It is solving friction in different parts of work and everyday life:

- Sonobolt makes it easier to turn a person's own music into a continuous DJ mix.
- QuotesDone simplifies the process of obtaining and comparing supplier quotations while protecting the buyer's identity until they choose to reveal a supplier.
- MubinFlow is being developed to bring HR, payroll and connected company operations into a more organised, explainable workflow.

The common thread is not the industry. It is the method: **find a process that should work better, then build the software that makes it work better.**

### 1.4 Brand architecture: endorsed portfolio

Use one parent company identity with distinct product identities underneath it.

```text
QUOTES DONE TECHNOLOGIES
│
├── Sonobolt
│   └── Music technology / creative tools
│       └── sonobolt.com (existing product site)
│
├── QuotesDone
│   └── Anonymous supplier quotations / procurement platform
│       └── quotesdone.com (existing product site)
│
└── MubinFlow
    └── HR, payroll and business operations platform
        └── Corporate portfolio page for now; dedicated product site later if needed
```

**Parent-company level:** shared logo, corporate story, design quality, values, contact and portfolio navigation.

**Product level:** distinct product name, product-specific explanation, audience, screenshots, status, CTA, domain and application experience.

Never make the product marks look like three features of one software suite. They are independent products developed by the same company.

### 1.5 Audience

The corporate website has several audiences:

1. Business owners and decision-makers assessing the company and its software.
2. Potential enterprise and SME customers looking for a focused software solution.
3. Partners, distributors, suppliers and potential investors who want to understand the product portfolio.
4. Users discovering one of the products and checking who builds it.
5. Future team members and collaborators evaluating the company's ambition and quality.

The homepage must make sense to a first-time visitor in a few seconds. It should answer:

- What is this company?
- What does it build?
- Which products are available?
- Which product is relevant to me?
- Where do I go next?

---

## 2. Website and channel strategy

### 2.1 One corporate website — keep product websites separate

Build one excellent corporate website that acts as the parent brand's central presence and product portfolio.

The corporate website should include:

- The company story and positioning.
- A portfolio overview of all current products.
- A dedicated corporate page for each product.
- The company's approach and capabilities.
- A credible contact route for business enquiries and partnerships.

The corporate website should **not** replace the product conversion sites.

| Destination | Role | Recommended treatment |
|---|---|---|
| Parent-company website | Corporate identity, portfolio, credibility, partnerships | Build/upgrade this website now |
| `sonobolt.com` | Sonobolt product discovery, pricing, account/product journey | Retain as a separate destination; link from the portfolio |
| `quotesdone.com` | QuotesDone marketplace, buyers, suppliers, portals and product SEO | Retain as a separate destination; link from the portfolio |
| MubinFlow | HR/payroll/operations product | Start with a corporate portfolio page and controlled demo/walkthrough CTA; consider a standalone site closer to public launch |

**Important domain rule:** the corporate domain must clearly belong to the parent company, not be confused with the QuotesDone marketplace. Use the current parent-company domain if one already exists. If a new domain is required, propose candidate names and verify availability before purchase; do not assume a domain is available.

### 2.2 Instagram and social channels

Start with **one central Quotes Done Technologies Instagram account** as the corporate voice. It should communicate the company's product-building philosophy and introduce each product in a consistent editorial format.

Do not create three inactive social accounts simply because there are three products. Equally, do not fill one feed with unrelated promotional posts that confuse the audience.

Recommended content pillars:

- **Products in action:** short demonstrations of a real problem and how one product handles it.
- **Work, rethought:** explain one inefficient workflow and the better process the product introduces.
- **Behind the build:** product decisions, design details, engineering craft and lessons from building.
- **Company perspective:** the company's thinking about automation, software, productivity and operations.

Use clear product identifiers on every post (e.g. SONOBOLT / QUOTESDONE / MUBINFLOW) and keep the visual identity recognisably corporate. Do not force every post into one identical template; create a repeatable editorial system.

**When to create a dedicated product account:** only when a product has enough product-specific content, a distinct active audience, a dedicated acquisition budget or customer community that benefits from its own channel. Sonobolt may reach this point earlier because music consumers and DJs have a different audience from B2B procurement and HR buyers. Until then, the parent account is the company channel; existing product accounts, if any, should not be deleted or renamed without checking current use.

**Suggested corporate Instagram bio**

> Independent software products. Smarter ways to work.  
> Built in Dubai. Designed around real problems.  
> Explore our products ↓

Use the actual approved handle and link destination after checking availability.

---

## 3. Creative direction: premium, precise, cinematic

### 3.1 The experience we want

The website should feel like visiting a serious technology company with an unusually strong sense of design and engineering craft.

The first impression should be:

- Confident, not loud.
- Advanced, not gimmicky.
- Premium, not decorative.
- Cinematic, not slow.
- Technological, not filled with generic “AI” symbols.
- Human and understandable, not cold or inaccessible.

Use the broad qualities people appreciate in exceptional technology websites—clear hierarchy, product-led storytelling, beautiful typography, precise motion, strong art direction, restraint and excellent responsive execution. Do **not** copy Apple, NVIDIA, Tesla, SpaceX or another company's layouts, wording, animations, trade dress or assets. They are quality references, not templates.

### 3.2 Visual concept: “From complexity to clarity”

Develop one recognisable visual idea for the corporate website:

**A complex system resolves into a clear, purposeful structure.**

Use an abstract, refined digital structure to represent the company's approach: information, tasks or disconnected components converge, pass through a precise central system and emerge as organised paths or useful outcomes.

This should be an original visual metaphor, not a generic AI brain, robot, glowing circuit board, blue-purple gradient sphere or starfield.

The visual language can combine:

- Deep ink/charcoal surfaces with areas of warm white or very light neutral space.
- Fine lines, measured grids, precise geometry and subtle depth.
- Carefully controlled light, reflections and shadows.
- Product-interface fragments used as real evidence, not random fake UI.
- One restrained accent colour derived from the existing company identity.

The logo and its brand rules take precedence over every suggestion here.

### 3.3 Colour system

First inspect the actual company logo, its brand files and the existing site. Extract the real primary and secondary colours and build CSS design tokens around them.

Suggested structural palette if the current brand allows it:

- **Primary dark:** deep ink / near-black for high-impact sections.
- **Primary light:** warm white / clean paper for reading and contrast.
- **Neutral family:** carefully stepped greys for copy, dividers, borders and quiet surfaces.
- **Brand accent:** the most recognisable existing logo colour, used sparingly for key interaction states, highlights and selected data points.
- **Status colours:** only where status meaning is required; never as decoration.

Do not introduce several competing accent colours to distinguish the three products on the corporate site. Use product logos, typography, labels and imagery to differentiate them. The products can retain their own palettes on their own domains.

Do not default to the familiar neon cyan/purple “AI startup” look unless those colours are genuinely part of the approved corporate identity.

### 3.4 Typography

Use a premium contemporary sans-serif for the core interface and an optional restrained mono face for small technical labels, metadata and section indices.

Typography should feel editorial and engineered:

- Large, expressive but readable hero typography.
- Strong difference between headline, body, label and metadata.
- Short line lengths and generous line-height for paragraphs.
- Carefully controlled letter spacing; no excessive all-caps blocks.
- Sentence case for most navigation, buttons and section headings.

Inspect the existing brand font and licence. Preserve it if it is a deliberate company choice. If a replacement is necessary, use a professional, properly licensed web font and document the choice. Avoid using a fashionable display font merely for novelty.

### 3.5 Layout and spatial design

Use a disciplined responsive grid, not a stack of identical rounded cards.

- Maximum content width: approximately 1,400–1,520 px on very wide screens, adjusted to the current design system.
- Desktop: 12-column grid with strong alignment and asymmetrical compositions where useful.
- Tablet: simplify the grid without losing visual intent.
- Mobile: 4-column logic or a deliberate single-column flow; preserve hierarchy and crop imagery intentionally.
- Generous outer margins and section spacing.
- Mix full-bleed cinematic sections with quiet editorial reading sections.
- Thin dividers, subtle borders and deliberate negative space.
- Use rounded corners sparingly. Avoid making every component a glass card.

### 3.6 Surfaces and imagery

Prefer original visuals and real product material over stock photos.

Use:

1. The actual company logo and product marks.
2. Real screenshots or screen recordings from the existing products, once checked and approved.
3. Bespoke abstract 3D or motion assets created specifically for the company site.
4. Carefully art-directed macro details, material renders or abstract system visuals where they add meaning.

Do not fabricate realistic product screenshots, metrics, customer logos or dashboards. Any mock interface used as an abstract illustration must be clearly non-functional and must not imply a capability that does not exist.

---

## 4. Motion, GSAP and Three.js direction

Advanced motion is important to the intended quality, but it must serve the story. A website is not premium merely because it contains WebGL.

### 4.1 Signature hero animation

Create one signature homepage hero experience around **complexity resolving into clarity**.

Preferred sequence:

1. A dark, quiet field establishes the scene.
2. Fine points, lines or thin geometric structures appear as separate elements.
3. The elements begin to align and connect into a coherent form.
4. A precise central structure or processing plane briefly becomes the visual focus.
5. The structure resolves into three clearly differentiated paths or product markers representing Sonobolt, QuotesDone and MubinFlow.
6. The headline and explanatory copy remain readable throughout.

This is an art direction brief, not a command to use a specific expensive shader. Choose the lightest implementation that achieves the effect.

**Technical preference:** use CSS/SVG for interface motion and simple geometry; use GSAP for choreographed sequences and scroll-tied movement; use Three.js only for the hero or a small number of genuinely valuable 3D scenes. Lazy-load WebGL, dynamically import large dependencies and provide a beautiful static fallback.

### 4.2 Motion language

- Motion should be deliberate, quiet and physically coherent.
- Use staggered reveals only where they establish hierarchy.
- Use horizontal or depth movement for spatial continuity, not random flying text.
- Use restrained parallax and perspective; avoid making users fight the scroll.
- Avoid cursor-following effects that are distracting or unusable on touch screens.
- Use page transitions only if they remain fast and do not block navigation, browser history, direct links or back/forward behaviour.
- Do not hide important copy until an animation completes.
- Never trap the visitor in an intro animation.
- No autoplay audio.

### 4.3 Motion quality and accessibility

- Respect `prefers-reduced-motion` everywhere.
- Provide a non-WebGL experience for unsupported devices or low-power mode.
- Avoid flashing, rapid full-screen changes and excessive scroll hijacking.
- Ensure animation layers do not intercept clicks or keyboard focus.
- Keep the navigation, text and core content available if scripts fail.
- On mobile, simplify or remove heavy 3D. Do not send a desktop-quality WebGL scene to every phone.

### 4.4 Performance requirements

Target the following at the 75th percentile where field data is available:

- Largest Contentful Paint (LCP): 2.5 seconds or better.
- Interaction to Next Paint (INP): 200 ms or better.
- Cumulative Layout Shift (CLS): 0.1 or better.

Also:

- Compress and correctly size every image/video.
- Use modern formats where supported.
- Lazy-load below-the-fold imagery and non-critical 3D.
- Preload only genuinely critical fonts/assets.
- Prevent layout shifts by reserving media dimensions.
- Avoid large JavaScript bundles for simple content sections.
- Use video posters and lightweight mobile alternatives.
- Measure the finished site on a real mobile device, not only desktop emulation.

---

## 5. Information architecture

### Main navigation

Use a concise, premium navigation bar:

- **Home** (logo link)
- **Products**
- **Our approach**
- **Company**
- **Contact**
- Primary CTA: **Discuss a project** or **Get in touch**

The navigation should be simple and stable. Do not create a mega-menu unless the product portfolio grows enough to justify it.

### Site map

```text
/
├── /products
│   ├── /products/sonobolt
│   ├── /products/quotesdone
│   └── /products/mubinflow
├── /approach
├── /company
├── /contact
└── /insights                (only if real editorial content will be maintained)
```

Do not publish empty pages, placeholder blog posts, fake case studies or dead links. If Insights is not ready, leave it out of the navigation until there is a genuine editorial plan.

---

## 6. Homepage — exact section order and draft copy

The homepage must tell one coherent story. Do not make it a generic collection of service cards.

### Section 01 — Navigation

Transparent or near-transparent over the hero at the top. Transition to a solid, refined surface after scrolling. Keep the logo at its approved size and proportions.

Desktop: left logo, central/right navigation, one clear CTA.  
Mobile: compact logo and a carefully designed menu sheet; keep the primary action easy to reach.

### Section 02 — Hero

**Eyebrow**

`QUOTES DONE TECHNOLOGIES  /  DUBAI, UAE`

**Headline**

> We build software that moves work forward.

**Supporting copy**

> From complex business workflows to everyday creative tasks, we turn friction into focused software — built around the way people actually work.

**Primary CTA:** `Explore our products`  
**Secondary CTA:** `Work with us`

**Visual:** the signature “complexity to clarity” animation. The product names should appear as part of the resolved visual, not as a random carousel.

Keep the hero text to a controlled width. It must remain readable over every animation frame. No long animated intro before the message appears.

### Section 03 — A concise point of view

**Heading**

> Better software starts with a better question.

**Copy**

> Where is time being lost? Which decisions are harder than they should be? What still depends on manual work, disconnected tools or unnecessary back-and-forth? We start there — then build a clearer way through it.

**Visual:** a split composition showing fragmented process elements on one side resolving into an organised workflow on the other. Keep it abstract unless real approved product material is used.

### Section 04 — Product portfolio

**Eyebrow:** `THE PORTFOLIO`  
**Heading:** `Different problems. One way of thinking.`

**Intro copy:**

> Each product has its own purpose, audience and experience. What connects them is a belief that software should remove friction, not add another layer of it.

Show three product compositions. Avoid identical cards in a basic three-column grid. Use a staggered or asymmetric editorial layout on desktop; on mobile, use a clean, sequential stack.

#### Product 01 — Sonobolt

**Category:** `MUSIC TECHNOLOGY`  
**Status:** `LIVE PRODUCT — SONOBOLT MIX` (verify current availability before publishing)

**Headline:**

> Your music. One continuous set.

**Description:**

> Sonobolt turns your own tracks into a continuous DJ mix, ready to play from the first bar to the last.

**CTA:** `Explore Sonobolt` → `https://sonobolt.com`

**Visual direction:** an original sound-wave or audio timeline composition. Use a real product preview if available. Avoid generic headphones/DJ stock photography.

#### Product 02 — QuotesDone

**Category:** `SMART PROCUREMENT`  
**Status:** `LIVE PRODUCT` (verify live status before publishing)

**Headline:**

> Better quotes. Less chasing.

**Description:**

> QuotesDone helps customers describe a job once, receive anonymous quotations from licence-checked UAE suppliers and compare their options before revealing the supplier they choose.

**Optional factual line:**

> Posting and comparing are free. A 3% reveal fee applies only to the quotation the customer chooses to open. Confirm this commercial model against the current product site before publishing.

**CTA:** `Explore QuotesDone` → `https://quotesdone.com`

**Visual direction:** a refined procurement workflow: request → anonymous quotations → comparison → chosen supplier revealed. Use actual product UI or clearly illustrative diagrams. Do not show personal details or imply a live quote if the data is sample data.

#### Product 03 — MubinFlow

**Category:** `HR, PAYROLL & OPERATIONS`  
**Status:** `IN DEVELOPMENT` or `PRIVATE PREVIEW` — owner must confirm before launch.

**Headline:**

> Bring people and operations into better focus.

**Description:**

> MubinFlow is being developed for UAE businesses that want a more connected way to manage people, payroll and the work around them — with clearer workflows and more explainable decisions.

**CTA:** `Discover MubinFlow` → `/products/mubinflow`

On the MubinFlow detail page, use `Request a walkthrough` only if a working, approved demo and a real response process are available. Otherwise use `Learn about the product` or a clearly labelled private-preview enquiry.

**Visual direction:** use only approved screenshots from the latest build. Do not display planned screens, capabilities or unverified payroll rules as production functionality. Any sample data must remain clearly fictional where required by the product's demo rules.

### Section 05 — How we build

**Eyebrow:** `OUR APPROACH`  
**Heading:** `Understand the work. Design the system. Make it better.`

Three stages:

**01 — Understand**

> We study the real process, the people involved and the points where work slows down.

**02 — Design and build**

> We shape a focused product around the job it needs to do — from the workflow and interface to the underlying system.

**03 — Refine**

> We test the details, learn from use and improve the experience as the product evolves.

Use a linear visual sequence or a single connected diagram. Keep this section concise and credible. Do not claim a formal methodology, certification or delivery guarantee unless one exists.

### Section 06 — Capabilities

**Heading**

> The right technology for the work that needs doing.

Use four concise capability areas only where they accurately reflect the company's delivery capability:

1. **Workflow automation** — reducing repetitive steps, handovers and manual follow-up.
2. **Business software** — designing focused applications around operational requirements.
3. **Document and data workflows** — turning business information into structured, usable processes where the product supports it.
4. **System integration** — connecting tools and processes so information moves with less friction.

Do not turn this into a long list of every technology or framework. Do not imply that each capability is available as a packaged service if the company does not actually offer it.

### Section 07 — Company philosophy

**Heading**

> Technology should make work feel lighter.

**Copy**

> We believe the best software is not the software with the most buttons. It is the software that makes the next step clear, removes unnecessary effort and gives people more room to focus on the work that matters.

Use a calm, image-led section. Give it space. This is the emotional centre of the homepage.

### Section 08 — Corporate CTA

**Heading**

> Have a process that could work better?

**Copy**

> Tell us what is slowing things down. We would like to understand the problem.

**CTA:** `Start a conversation`

Link to the contact page. Do not promise a free consultation or a delivery timeline unless the owner has approved that offer.

### Section 09 — Footer

Include:

- Approved company logo.
- `Quotes Done Technologies` as the legal/company identity.
- Short descriptor: `Independent software products. Smarter ways to work.`
- Product links: Sonobolt, QuotesDone, MubinFlow.
- Company links: Our approach, Company, Contact.
- Corporate social links only when the official accounts are confirmed.
- Correct legal/contact information from the existing company source of truth.
- Copyright year generated dynamically.

Do not invent a company address, phone number, support email, licence number, social URL or legal entity suffix. Verify each against the existing official company details before publishing.

---

## 7. Product detail page requirements and copy

Each product page should feel like a considered editorial product story, not simply a larger portfolio card.

### 7.1 Sonobolt — `/products/sonobolt`

**Audience:** people who want to create a continuous DJ mix from their own music; event users and music creators where the live product supports them.

**Opening headline**

> Your tracks. One continuous mix.

**Supporting copy**

> Sonobolt brings your own music together into one continuous DJ set, ready to play without staying at the decks.

**Explain the product simply**

1. Bring the music you have the right to use.
2. Set the duration and submit the mix.
3. Receive one continuous audio file and the associated track information.

Confirm all current workflow details, supported formats, file limits, privacy and pricing against `sonobolt.com` before copying them. The current product site describes Sonobolt Mix at AED 99 per hour of delivered mix, up to four hours, with no subscription; only include these facts if they remain accurate at implementation time.

**CTA:** `Visit Sonobolt` → `https://sonobolt.com`

**Do not:** present Sonobolt as a replacement for live DJs. Its own product positioning makes a distinction between a live DJ reading a crowd and a prepared mix for times when nobody is at the decks. Preserve that nuance.

### 7.2 QuotesDone — `/products/quotesdone`

**Audience:** customers sourcing work or supplies in the UAE; suppliers who want to receive relevant quotation opportunities.

**Opening headline**

> A clearer way to get the right quote.

**Supporting copy**

> QuotesDone brings customers and UAE suppliers into a more structured quotation process. Describe the job once, compare anonymous offers and reveal only the supplier you choose.

**Customer workflow**

1. Describe the job and provide the relevant documents or details.
2. The platform routes the request to relevant suppliers.
3. Compare the quotations in one place.
4. Reveal the supplier you choose.

**Supplier workflow**

1. Complete the supplier profile and licence checks.
2. Receive relevant requests for the trades you cover.
3. Submit quotations without seeing the buyer's identity, according to the platform rules.

Verify each statement against the current platform, trade coverage, licence-check process, anonymity rules, fees and supplier terms. Do not use “every supplier”, “every trade” or “guaranteed best price” unless the current product rules support that exact claim.

**CTA:** `Visit QuotesDone` → `https://quotesdone.com`

### 7.3 MubinFlow — `/products/mubinflow`

**Audience:** UAE businesses evaluating HR, payroll and connected operations software.

**Opening headline**

> A clearer way to run the work behind your people.

**Supporting copy**

> MubinFlow is being developed to connect HR, payroll and day-to-day operations in a more organised experience for UAE businesses.

**Potential areas to describe — status-check each one before publication**

- People records and HR workflows.
- Payroll preparation and explainable calculations.
- WPS file generation and validation workflows.
- Leave, time and attendance processes.
- Documents, letters and employee requests.
- Tasks, decisions and operational handovers.
- Management visibility and reporting.

These are based on the product's development direction. A feature must not be represented as live or commercially available simply because it appears in a plan, repository document, demo concept or unmerged branch. The owner must verify the latest shipped build and the allowed claims before each feature is published.

**Proof and trust rules**

- Never say “fully compliant”, “100% accurate”, “certified”, “approved by the Ministry” or similar without the exact evidence and explicit approval.
- Do not claim a regulator endorsement.
- Do not imply that AI makes payroll decisions or calculates pay unless that is an approved and accurate description. The product direction emphasises deterministic, explainable calculation logic.
- Do not show real salary, bank or employee data. Use approved fictional demo data only.
- Do not claim certifications that the company does not hold.

**CTA:** `Request a private preview` only if the owner confirms the preview is available and the enquiry will be handled. Otherwise use a non-transactional CTA and an accurate status label.

---

## 8. Company and approach pages

### 8.1 Company page — `/company`

**Opening headline**

> A software company built around better ways to work.

**Copy**

> Quotes Done Technologies builds and develops independent software products that address specific problems in the way people create, source, manage and operate. We look for the unnecessary steps, the disconnected information and the manual work that can be improved — then turn that understanding into focused software.

Add a brief Dubai/UAE company context, the product portfolio and the company's principles. Do not create a fictional company history, founding story, number of years in business, team biographies, investor names or milestones. Use verified details from the company owner only.

### 8.2 Our approach page — `/approach`

**Opening headline**

> Good software begins with understanding the work.

Suggested sections:

- Start with the actual process, not a trend.
- Design around the people who use the system.
- Automate the repetitive work, not human judgement that matters.
- Make important information and next steps easier to find.
- Build, test, learn and refine.

Keep the page specific and concise. Avoid a standard agency process diagram with invented discovery workshops, sprint lengths or delivery commitments.

---

## 9. Contact page and lead handling

### Opening copy

**Heading:**

> Let's talk about what could work better.

**Body:**

> Tell us a little about your business, the process you want to improve or the product you would like to know more about. We will review your message and get back to you through the contact details you provide.

### Form fields

Keep the form short:

- Name
- Work email
- Company (optional)
- What are you contacting us about? (Product enquiry / Software solution / Partnership / Other)
- Message
- Privacy acknowledgement, linked to the correct corporate privacy policy

The form must have validation, accessible labels, clear success and error states, spam protection and secure handling. Connect it to an existing verified inbox or CRM integration if one exists. Do not invent an email endpoint or silently discard submissions.

If the existing project has a working WhatsApp, email or CRM action, preserve and test it. Do not display a personal WhatsApp number as the company's main contact unless the owner has confirmed it.

---

## 10. Interaction design and interface details

### Navigation

- Sticky, refined and unobtrusive.
- Clear hover/focus states.
- Mobile menu opens and closes predictably, traps focus only while open, closes on Escape and returns focus to the trigger.
- Active page state must be visible without relying on colour alone.

### Buttons and links

- One primary button style and one secondary/link style.
- Every button must perform a real action.
- Use clear verbs: Explore, Visit, Discover, Contact, Request.
- External product links should clearly communicate that the visitor is leaving the corporate site if the context requires it.
- No fake disabled controls, dead cards or clickable-looking decoration.

### Portfolio interactions

- Each product item should have a distinct reveal or transition that relates to its product category.
- Keep labels, status and CTA visible and keyboard accessible.
- Do not require hover to discover product information.
- On touch screens, use tap states or static content, not hover-dependent design.

### Scroll interactions

- Use a restrained scroll narrative to connect sections.
- Avoid long pinning sequences that make the site feel slow or cause problems on mobile.
- Do not hijack the scroll wheel or disable normal browser scrolling.
- Ensure content remains reachable when animations are disabled.

### Loading and error states

- The site must remain useful if 3D or animation libraries fail.
- Use a lightweight initial render with the central message available immediately.
- Avoid a long branded loading screen.
- If the hero asset is still loading, display its designed poster/fallback without shifting the layout.

---

## 11. Technical implementation requirements

### 11.1 Initial codebase audit

Before changing files, report:

- Framework and runtime versions.
- Current route structure.
- Existing logo, icon and product assets.
- Existing fonts and brand colour tokens.
- Current homepage sections and content.
- Current form, contact and analytics integrations.
- SEO metadata and sitemap status.
- Existing animation libraries and bundle impact.
- Hosting/deployment model.
- Any broken, deprecated or placeholder elements discovered.

Do not expose secrets, environment values or credentials in the report or commit.

### 11.2 Architecture

Use reusable components and a clean corporate-site content model. Keep the three product entries in a central configuration source so the product name, description, status, logo, URL, CTA and display order can be maintained without editing multiple page components.

Suggested data shape (adapt to the current stack):

```ts
type ProductStatus = "live" | "private-preview" | "in-development";

type PortfolioProduct = {
  slug: "sonobolt" | "quotesdone" | "mubinflow";
  name: string;
  category: string;
  status: ProductStatus;
  shortDescription: string;
  detailDescription: string;
  corporatePath: string;
  externalUrl?: string;
  logoAsset?: string;
  heroAsset?: string;
  primaryActionLabel: string;
};
```

The exact type system can differ. The essential requirement is that status and CTA are explicit and centrally managed.

### 11.3 Stack guidance

- Preserve the existing stack where possible.
- Use TypeScript if the project already uses it.
- Reuse the existing CSS/token/component architecture where sound.
- Use GSAP for controlled timelines and ScrollTrigger only where needed.
- Use Three.js only for the signature 3D visual or another justified scene.
- Do not install several overlapping animation frameworks.
- Avoid adding a heavyweight visual library for a single small effect.
- Keep page content server-rendered/static where the current architecture supports it; use client-side code for actual interactions and animation only.
- Keep components modular, typed and maintainable.

### 11.4 Responsive design

Test at minimum:

- Large desktop: 1920 × 1080.
- Standard desktop: 1440 × 900.
- Laptop: 1280 × 800.
- Tablet portrait and landscape.
- Mobile: 390 × 844 and 375 × 812.
- A narrow mobile width around 320–360 px.

Check the actual layout, line breaks, crop, motion simplification, tap targets, menu, form, footer and product links. Do not only check that the page technically fits.

### 11.5 SEO and sharing

Implement:

- Unique page titles and meta descriptions.
- Canonical URLs.
- Correct Open Graph and social-sharing imagery.
- Favicon and appropriate logo variants.
- XML sitemap and robots rules.
- Semantic heading hierarchy.
- Descriptive internal links and image alt text.
- Structured data only where accurate (e.g. Organization and appropriate SoftwareApplication entries).
- No fabricated ratings, reviews, aggregate ratings, offers or customer counts.
- Each corporate product page should target the product name and a truthful category description without duplicating the entire standalone product landing page.

The product sites should keep their own SEO strategy. Do not create copied duplicate content that competes with `sonobolt.com` or `quotesdone.com`.

### 11.6 Accessibility

Target WCAG 2.2 AA as a practical implementation standard:

- Keyboard access to all navigation and controls.
- Clear visible focus states.
- Sufficient text and interface contrast.
- Semantic landmarks and headings.
- Accessible form labels and errors.
- Reduced-motion support.
- Meaningful alt text; decorative images hidden from assistive technology.
- No information conveyed only by colour, hover or animation.
- Dialog/menu focus management.

### 11.7 Analytics and privacy

Preserve any existing analytics and consent requirements. Do not add advertising or analytics cookies without the correct consent and privacy treatment. Track only useful events such as product-card clicks, external product visits, contact-form submissions and CTA engagement, using the existing approved analytics system if present.

---

## 12. Copywriting rules — the website must not sound AI-generated

Write like a confident technology company with a real point of view. The copy should sound as if it came from a founder who understands the products and the problems they solve.

### Do

- Use concrete nouns and active verbs.
- Keep headlines short and memorable.
- Explain the problem before the technology.
- Use plain English and natural rhythm.
- Vary sentence length; do not make every section follow the same three-bullet formula.
- Use specific product workflows where they are verified.
- Be ambitious about the company's direction but accurate about current product status.
- Use British English spelling by default, unless a product's established public copy uses a deliberate alternative.

### Do not

- Use generic AI phrases such as “revolutionising the way businesses operate”.
- Repeatedly say “seamless”, “empower”, “unlock”, “leverage”, “cutting-edge” or “transformative”.
- Fill every section with three identical feature bullets.
- Use fake statistics or market-leading claims.
- Say “the world's first”, “the only”, “unmatched”, “stronger than anything else” or “number one” without independently supportable evidence.
- Describe a product as fully automated if people still need to make decisions or carry out steps.
- Call the company an AI company just because some products use AI or automation.
- Write vague claims such as “we create innovative solutions for every industry”.

**Voice:** intelligent, direct, calm, ambitious, precise and human.

---

## 13. Brand consistency across three different products

The corporate site must unify the company without erasing the products' distinct personalities.

| Layer | Shared or separate? | Rule |
|---|---|---|
| Parent logo and company name | Shared | Use approved Quotes Done Technologies identity |
| Corporate typography and layout | Shared | One consistent corporate design system |
| Product names and product marks | Separate | Preserve each product's established identity |
| Product colours | Separate where already established | Do not forcibly recolour product marks to match corporate accent |
| Corporate Instagram voice | Shared | Editorial company voice with clearly identified products |
| Product applications and login | Separate | Never merge the applications or authentication |
| Product websites and SEO | Separate | Retain existing product-specific domains and journeys |
| Product statuses | Product-specific | Make live/private-preview/development status explicit |

---

## 14. Implementation phases and definition of done

### Phase 0 — inspect and protect

- Audit the existing corporate website project.
- Identify the correct parent-company domain and confirm whether the current project is actually the corporate site.
- Confirm the existing company logo and brand assets.
- Record all existing functionality and integrations that must remain.
- Check all links to the three product destinations.
- Create a safe branch/backup before major structural edits.

**Exit condition:** the target project, brand assets, routes, integrations and protected product boundaries are understood.

### Phase 1 — design foundation

- Establish design tokens for colour, type, spacing, borders, shadows and motion.
- Establish responsive grid and container rules.
- Design navigation, buttons, links, form elements and portfolio system.
- Create the hero visual direction and its fallback.
- Build a small reusable component system.

**Exit condition:** one coherent premium system exists and works at desktop and mobile sizes.

### Phase 2 — content and structure

- Build the homepage sections in the exact order defined above.
- Build the portfolio index.
- Build Sonobolt, QuotesDone and MubinFlow corporate detail pages.
- Build Company, Approach and Contact pages.
- Connect every CTA to a real destination.
- Use accurate product statuses and approved content.

**Exit condition:** every route has complete, credible content and no placeholder or dead links.

### Phase 3 — motion and visual finish

- Implement the signature hero sequence.
- Add restrained GSAP sequences where appropriate.
- Add product-specific transitions and micro-interactions.
- Add scroll-linked storytelling only where it improves understanding.
- Implement reduced-motion and mobile fallbacks.

**Exit condition:** motion supports the message, remains smooth and never blocks usability.

### Phase 4 — responsive, accessibility and performance QA

- Test all listed breakpoints.
- Test keyboard-only navigation and screen-reader structure.
- Test reduced-motion mode.
- Test with WebGL disabled or unavailable.
- Test forms, validation, spam protection and delivery.
- Test all external product links.
- Run Lighthouse/PageSpeed or the project's equivalent audits.
- Check image weight, font loading, bundle size and layout shift.

**Exit condition:** no critical usability, accessibility, broken-link or performance defects remain.

### Phase 5 — SEO and launch handover

- Finalise metadata, canonical URLs, sitemap, robots rules and social cards.
- Verify legal/footer/company contact details.
- Verify every product statement and status with the owner.
- Check analytics and privacy behaviour.
- Provide deployment steps and a rollback note.
- Provide a handover listing all changes, test results and any remaining owner decisions.

**Exit condition:** the corporate website is ready for the owner's final review and deployment.

---

## 15. Acceptance checklist

The implementation is not complete until every applicable item below passes.

### Brand and strategy

- [ ] Existing company logo is preserved and used correctly.
- [ ] The company is clearly the parent identity; QuotesDone is clearly one product.
- [ ] The three products are presented as distinct products under one company.
- [ ] The website does not look like a generic SaaS template or a generic AI agency.
- [ ] Product-specific domains and applications remain separate and working.

### Experience and design

- [ ] Homepage communicates what the company does within the first screen.
- [ ] Product portfolio is easy to understand and navigate.
- [ ] Each product has a distinct, accurate description and status.
- [ ] Desktop experience feels premium and cinematic without being slow.
- [ ] Mobile experience is intentionally designed, not merely responsive by accident.
- [ ] 3D and animation have static/reduced-motion fallbacks.
- [ ] No animation blocks reading, navigation or form completion.
- [ ] Buttons, links, menus and cards all work.

### Content and trust

- [ ] No AI-sounding filler or exaggerated statements.
- [ ] No fake metrics, testimonials, customers, certifications or partnerships.
- [ ] No unverified product features are described as live.
- [ ] MubinFlow is not marketed as fully launched unless explicitly confirmed.
- [ ] QuotesDone's fees, anonymity and supplier verification claims match the current product.
- [ ] Sonobolt's product details, pricing and availability match the current product.
- [ ] Legal name, company contact details and footer information are verified.

### Engineering and quality

- [ ] Existing forms and integrations still work.
- [ ] No product application, authentication or database has been changed.
- [ ] All target breakpoints have been checked.
- [ ] Keyboard, focus and reduced-motion behaviour have been checked.
- [ ] WebGL failure does not break the page.
- [ ] SEO metadata and social-sharing previews are present.
- [ ] No critical console errors, broken routes or failed network requests remain.
- [ ] Performance has been measured on mobile.
- [ ] Deployment and rollback instructions are documented.

---

## 16. Final direction to Claude

The goal is not to make a normal company website look more futuristic by adding effects. The goal is to create a corporate digital experience that communicates the company's ambition, product quality and engineering discipline before a visitor has even opened one of the products.

Make the site feel **designed, not decorated**.

Use the company's existing identity as the foundation. Build an original visual language around the idea of complexity becoming clarity. Let the product portfolio be the centre of the story. Use motion with purpose. Make the writing sound human. Keep the claims honest. Protect the standalone products.

A visitor should leave with three impressions:

1. Quotes Done Technologies is a serious software company with a clear point of view.
2. The products solve different, understandable problems and are built with care.
3. The company is capable of turning complicated workflows into software that feels clear, useful and considered.

**Now inspect the current corporate website workspace and implement the brief. Do not stop at a proposal.**

---

## Reference material to inspect before publishing

These are product references, not permission to change their codebases:

- Sonobolt product website: <https://sonobolt.com/>
- QuotesDone product website: <https://quotesdone.com/>
- MubinFlow repository/product context: <https://github.com/ahmadmhdnabilalzain-bot/MubinFlow>

For MubinFlow, inspect the latest owner-approved branch and current shipped product before publishing claims. Repository plans, handover notes, mock-ups, demos and unmerged work are not automatically proof that a feature is publicly available.
