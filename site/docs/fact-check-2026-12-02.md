# Fact-check: live product sites (2026-12-02)

**Status: NOT VERIFIED. Both live sites were unreachable from this session, so no claim below has been checked against the live text.**

## What was attempted

| Host | Attempt | Result |
|---|---|---|
| https://sonobolt.com/ | curl through the agent proxy | `CONNECT tunnel failed, response 403` (egress proxy refused the host) |
| https://sonobolt.com/ | WebFetch | `getaddrinfo ENOTFOUND sonobolt.com`, host outside the session's allowed network domains |
| https://quotesdone.com/ | curl through the agent proxy | `CONNECT tunnel failed, response 403` (egress proxy refused the host) |
| https://quotesdone.com/ | WebFetch | `getaddrinfo ENOTFOUND quotesdone.com`, host outside the session's allowed network domains |

Subpages (pricing, FAQ, privacy, terms, how-it-works, suppliers) were not attempted, because the home pages could not be fetched and no links could be read from them.

Per the proxy guidance (`/root/.ccr/README.md`), the 403 is a policy denial and was not retried or routed around. To complete this check, `sonobolt.com` and `quotesdone.com` must be added to the session's allowed network hosts, or the page text must be pasted into the session. The check should then be re-run.

## Sonobolt (sonobolt.com)

| # | Claim | Verdict | Exact quote | URL |
|---|---|---|---|---|
| 1 | Site is live and offers "Sonobolt Mix" | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 2 | Turns the customer's own tracks into one continuous DJ mix delivered as one audio file | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 3 | AED 99 per hour of delivered mix | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 4 | Up to four hours | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 5 | No subscription | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 6 | A quote is shown before ordering and is the most you pay | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 7 | Uploaded songs are deleted once the mix is ready | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 8 | Customer must have the right to use the music | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 9 | Positioned as NOT a replacement for a live DJ (prepared mix for when nobody is at the decks) | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 10 | Sonobolt Studio and Sonobolt Visuals are "coming soon" | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 11 | Customer receives track information / tracklist with the mix | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |
| 12 | Company name and address in footer/contact | UNVERIFIED (fetch blocked) | n/a | https://sonobolt.com/ |

Tally: 0 CONFIRMED, 0 CONTRADICTED, 0 NOT FOUND, 12 UNVERIFIED.

## QuotesDone (quotesdone.com)

| # | Claim | Verdict | Exact quote | URL |
|---|---|---|---|---|
| 1 | Site is live | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 2 | Customers describe a job once and receive quotations from UAE suppliers | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 3 | Quotations are anonymous; buyer identity hidden from suppliers until reveal | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 4 | Suppliers are licence-checked (exact wording of the check) | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 5 | Posting and comparing are free | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 6 | 3% reveal fee applies only to the quotation the customer chooses to reveal, shown before payment | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 7 | Refund if the supplier does not respond within 5 working days | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 8 | Trade coverage wording (e.g. exclusions such as food and beverage) | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 9 | English and Arabic | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 10 | Suppliers do not see the buyer's identity when quoting | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |
| 11 | Company name, legal form and licence wording in footer ("QuotesDone Technologies" or "Quotes Done Technologies"?) | UNVERIFIED (fetch blocked) | n/a | https://quotesdone.com/ |

Tally: 0 CONFIRMED, 0 CONTRADICTED, 0 NOT FOUND, 11 UNVERIFIED.

## Wording the corporate site must avoid or change

Until the live sites are checked, the corporate site should not publish any product-fact claim above. Specifically:

1. Do not state prices (AED 99/hour, 3% reveal fee), limits (four hours), refund terms (5 working days), or coverage exclusions as fact. Each is UNVERIFIED.
2. Do not state the company name, legal form or licence wording for either product as settled. The two spellings in claim 11 must be resolved against the live footer and the trade licence.
3. Do not describe Sonobolt Studio or Sonobolt Visuals as available or as "coming soon" until claim 10 is confirmed.
4. Do not claim anonymity, licence-checking of suppliers, or identity hiding until claims 3, 4 and 10 are confirmed against the live text.
5. Do not describe Sonobolt as a DJ replacement or a substitute for a live DJ until claim 9 is confirmed. Use only the wording the live site uses.
6. Do not present any product page as "live" from this check alone. Claims 1 on each site are also UNVERIFIED.

Re-run this check once the two hosts are reachable and replace each UNVERIFIED row with CONFIRMED (quote + URL), CONTRADICTED (what the site says) or NOT FOUND.
