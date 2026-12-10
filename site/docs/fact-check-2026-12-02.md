# Fact-check: live product sites (2026-12-02)

**Status: VERIFIED against live text.** Earlier attempts (blocked egress) are superseded. Every row below was checked by fetching the page with `curl -sL` on 2026-12-02 and stripping the HTML to text, then reading the embedded text and footers.

**Tally:** Sonobolt 12 CONFIRMED (1 with a caveat), 1 CONTRADICTED, 0 NOT FOUND. QuotesDone 11 CONFIRMED (2 qualified), 0 CONTRADICTED, 0 NOT FOUND.

Read-only. No forms were submitted and nothing was signed in to.

## Sonobolt (sonobolt.com)

| # | Claim | Verdict | Exact quote | URL |
|---|---|---|---|---|
| 1 | Site is live and offers "Sonobolt Mix" | CONFIRMED, with caveat | "Sonobolt Mix" / "Available" (home page product list). Caveat: every page carries a site-wide chip reading "Under development". `app.sonobolt.com/create/` (the "Start a mix" target) returned no HTTP response from this check (curl code 000). | https://sonobolt.com/ |
| 2 | Turns the customer's own tracks into one continuous DJ mix, delivered as one audio file | CONFIRMED | "One continuous audio file, however long the mix is, as an MP3. It is never split into parts." | https://sonobolt.com/questions/ |
| 3 | AED 99 per hour of delivered mix | CONFIRMED | "AED 99 per hour of mix." Length is "worked out by the minute" (questions page). | https://sonobolt.com/pricing/ |
| 4 | Up to four hours | CONFIRMED | "Any length up to 4 hours. Always one file. No subscription." | https://sonobolt.com/pricing/ |
| 5 | No subscription | CONFIRMED | "There's no subscription, and nothing is added at checkout." | https://sonobolt.com/questions/ |
| 6 | Quote shown before ordering; it is the most you pay | CONFIRMED | "You see a quote before you order, and that quote is the most you can pay." | https://sonobolt.com/pricing/ |
| 7 | Uploaded songs are deleted once the mix is ready | CONFIRMED | "Your songs and everything made from them while mixing are deleted as soon as your mix is ready. We don't back them up." (The finished file itself is deleted 24 hours after its download link is sent.) | https://sonobolt.com/questions/ |
| 8 | Customer must have the right to use the music | CONFIRMED | "Songs that are yours to use this way: your own recordings and compositions, and music you have licensed or commissioned for it." Terms summary: "You choose and upload every song, and you alone answer for having the rights to it." | https://sonobolt.com/questions/ ; https://sonobolt.com/terms/ |
| 9 | Not a replacement for a live DJ; a prepared mix for when nobody is at the decks | CONFIRMED | "Sonobolt is for the hours when nobody is at the decks." Also: "No. On stage, a DJ brings the energy and reads the crowd. Sonobolt was started by a DJ, for the hours with no DJ." | https://sonobolt.com/ ; https://sonobolt.com/questions/ |
| 10 | Sonobolt Studio and Visuals are "coming soon" | CONFIRMED | "Sonobolt Studio" / "Coming soon"; "Sonobolt Visuals" / "Coming soon" | https://sonobolt.com/ |
| 11 | Customer receives track information / a tracklist with the mix | CONFIRMED | "You also get a tracklist showing the BPM, key and energy of each song. Those three figures are our estimates." | https://sonobolt.com/questions/ ; pricing page: "A tracklist with the BPM, key and energy of every song." |
| 12 | Company name and address in footer / contact | CONFIRMED (as printed) | "Sonobolt is run by quotesdone technologies, a sole establishment, E Trader (Professional) licence no. 1633275 (Dubai DET). Botanica, Jumeirah Village Circle (JVC), Dubai, United Arab Emirates." Name printed in lower case. | https://sonobolt.com/about/ ; every page footer; https://sonobolt.com/copyright/ |
| 13 | Customer sets the duration of the mix | **CONTRADICTED (the site disagrees with itself)** | Questions page: "Up to 4 hours. You choose the length, and the price follows it." Terms summary: "You do not choose the length of the mix. We estimate it from your songs and show it, with the price at AED 99 per hour, before you pay." Pricing page: "The final price follows the length we deliver, by the minute." | https://sonobolt.com/questions/ ; https://sonobolt.com/terms/ ; https://sonobolt.com/pricing/ |

Related site-status facts (not in the claim list, but they change what can be said):
- `https://sonobolt.com/terms/` and `https://sonobolt.com/privacy/` both say: "Draft. Pending final legal review before launch." Version 2026-11-09.
- `https://sonobolt.com/faq/` returns 404. The FAQ is at `/questions/`.

## QuotesDone (quotesdone.com)

| # | Claim | Verdict | Exact quote | URL |
|---|---|---|---|---|
| 1 | Site is live | CONFIRMED | "Anonymous quotes from licence-checked UAE suppliers." Home, how-it-works, faq, terms, privacy, contact, about and services all return 200. `/pricing` returns 404 (no pricing page exists). `/suppliers` redirects to `/portal`. | https://quotesdone.com/ |
| 2 | Customers describe a job once and receive quotations from UAE suppliers | CONFIRMED | "Describe the job once. We send it without your name to verified suppliers who have confirmed they work in your trade, anywhere in the UAE, and their quotes reach you in 3–5 working days." | https://quotesdone.com/ |
| 3 | Quotations are anonymous; buyer identity hidden from suppliers until reveal | CONFIRMED | "Your name is removed before any supplier sees it." Before reveal the supplier sees "The scope, the quantities, the emirate and any drawing whose identifying details have been covered"; after reveal, "Your name and contact details, to start the job." | https://quotesdone.com/ ; https://quotesdone.com/how-it-works |
| 4 | Suppliers are licence-checked | CONFIRMED (exact wording) | "Licence-checked suppliers only" and "Number, authority and expiry are read from the licence itself. An expired licence cannot quote." Hero: "Anonymous quotes from licence-checked UAE suppliers." | https://quotesdone.com/ |
| 5 | Posting and comparing are free | CONFIRMED | "Free to post your job and compare every quote" and "Posting and comparing are free." | https://quotesdone.com/ |
| 6 | 3% reveal fee applies only to the quotation the customer reveals; shown before payment | CONFIRMED | "3% of the selected quotation, nothing added for paying by card." "Pay 3% of the quote you choose, shown before you pay." FAQ: "3% of the value of the quote you choose, with no cap." | https://quotesdone.com/ ; https://quotesdone.com/faq |
| 7 | Refund if the supplier does not respond within 5 working days | CONFIRMED, qualified | Home: "If the supplier you revealed does not respond within 5 working days, everything you paid is refunded through Stripe." Refund policy adds the condition: the refund needs the supplier to be silent for 5 working days "and does not respond to QuotesDone's final contact attempt by phone, WhatsApp or email." | https://quotesdone.com/ ; https://quotesdone.com/refund-policy |
| 8 | Trade coverage, with exclusions | CONFIRMED (site wording) | "Every trade in the UAE except food & beverage, for now." Services page: "All trades — every trade except food & beverage" and "54 trades". | https://quotesdone.com/ ; https://quotesdone.com/services |
| 9 | English and Arabic | CONFIRMED | Page language tags: `lang="en"` and `lang="ar"`, with hreflang for en, en-AE, ar and ar-AE. Terms: "This document is made in Arabic and English. The Arabic version prevails for all purposes, including before the courts." | https://quotesdone.com/ ; https://quotesdone.com/terms |
| 10 | Suppliers do not see the buyer's identity when quoting | CONFIRMED | Before reveal, the supplier sees "The scope, the quantities, the emirate and any drawing whose identifying details have been covered", and "Your name is removed before any supplier sees it." | https://quotesdone.com/how-it-works |
| 11 | Exact company name, legal form and licence wording in footer | CONFIRMED (exact) | Footer: "© 2026 QuotesDone Technologies · Sole Establishment · DET Dubai Trader License No. 1633275 · Dubai, United Arab Emirates". The name is **"QuotesDone Technologies"**, one word, no space. Not "Quotes Done". Supplier agreement: "QuotesDone Technologies (كوتس دن للتكنولوجيا), a Sole Establishment licensed by the Dubai Department of Economy and Tourism (DET) under Trader License No. 1633275". | https://quotesdone.com/ ; https://quotesdone.com/contact ; https://quotesdone.com/supplier-agreement |

## Wording the corporate site must avoid or change

1. **Sonobolt length (claim 13).** Do not state who sets the length. The site says both "You choose the length" and "You do not choose the length." Use only "up to 4 hours" until Sonobolt resolves it.
2. **Sonobolt "live" status.** Sonobolt is marked "Under development" on every page, and `app.sonobolt.com` gave no response in this check. Do not describe Sonobolt Mix as "available" or "live" on the corporate site until the owner confirms both. Do not link "Start a mix" as a working action until the app resolves.
3. **Sonobolt legal pages are drafts.** Terms and Privacy both say "Draft. Pending final legal review before launch." Do not cite or link them as final terms.
4. **Licence wording mismatch.** QuotesDone says "DET Dubai Trader License No. 1633275". Sonobolt says "E Trader (Professional) licence no. 1633275". Both cite the same number under different licence names. Confirm the exact licence type against the trade licence, then use one wording on every site and on the corporate site.
5. **Company name casing.** QuotesDone uses "QuotesDone Technologies". Sonobolt prints "quotesdone technologies" in lower case. Use "QuotesDone Technologies" everywhere, never "Quotes Done". Do not print "L.L.C." The legal form is "Sole Establishment", as both sites state.
6. **Trade coverage overclaim.** "Every trade in the UAE" is an absolute claim that cannot be proven. Use "trades across the UAE, except food & beverage" or quote the site's own list (54 trades), and say "except food & beverage" every time.
7. **Refund (claim 7).** Never state an unconditional "refund if the supplier does not respond in 5 working days". Always include that QuotesDone's final contact attempt must also fail.
8. **Anonymity absolutes.** The About page says "No one sees your identity." That is true only before reveal. Use "Suppliers do not see your name until you reveal their quote."
9. **"Verified" and "licence-checked".** Use the site's exact description: licence number, issuing authority and expiry are read from the licence, and an expired licence cannot quote. Do not claim that every supplier is verified beyond that.
10. **Sample data.** The home page sample job (figures such as AED 38,750 and QD-7F2) is labelled "Sample data: a worked illustration... not a live request." Do not present those figures as real results.
11. **VAT.** The site says "No VAT is charged on the reveal fee." That is a tax position. Do not repeat it on the corporate site unless the owner's accountant confirms it.
12. **Contact channel.** QuotesDone lists a +1 (US) number as its WhatsApp contact. Sonobolt lists a +971 number. Confirm the contact details with the owner before they go on the corporate site. They are already marked [OWNER TO CONFIRM] in the copy deck.
13. **Sonobolt founder line.** The About page names a founder and a stage name. Do not repeat a personal name on the corporate site without the owner's explicit approval.
