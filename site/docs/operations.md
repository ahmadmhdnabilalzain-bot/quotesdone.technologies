# Operations: the corporate website

Who runs what, and what to do when something goes wrong. Names only: no address, number or secret value
belongs in this file or in the repository.

## Parts and where they run

| Part | Where | Name |
| --- | --- | --- |
| Static site | Cloudflare Pages, direct upload (no Git link) | project `quotesdone-technologies` |
| Contact endpoint | Pages Function `functions/api/contact.ts`, same project | `/api/contact` |
| Enquiry e-mail | Worker, reached only through the service binding `CONTACT_SENDER` | `qdt-contact` |
| Sending | Cloudflare Email Routing, `send_email` binding `EMAIL` | sender `contact@quotesdone-technologies.com` |
| Request limit | Worker rate-limit binding `RATE_LIMIT` (5 messages per 60 seconds per connection address) | namespace 1002 |

Nothing is stored in a database. The only persistent data is the enquiry e-mail in the company mailbox.

## Secrets register

| Name | Where it is set | Holder | Rotate |
| --- | --- | --- | --- |
| `CONTACT_TO` (the receiving inbox) | Secret on the Worker `qdt-contact`, set with `wrangler secret put` | The owner | When the company inbox changes. Re-check the `EMAIL` restriction afterwards (see deploy). |

The Cloudflare API token used for deployments is held by the owner's Cloudflare account and is not stored in
this repository. Bindings (`EMAIL`, `RATE_LIMIT`, `CONTACT_SENDER`) are configuration, not secrets.

## Deletion of enquiries (12 months)

The privacy notice says an enquiry and our replies are deleted 12 months after the last message in the exchange.

- Who: the owner, who holds the company mailbox.
- When: on the first working day of each month.
- How: in the mailbox, search for `Website enquiry:` (the subject the sender uses) and for the replies you
  sent to those visitors. For each conversation whose last message is more than 12 months old, delete the
  whole conversation, including the replies in the sent folder. Empty the trash.
- Record: one line in a private log (date, number of conversations deleted, nothing about the people). Do not
  paste names or messages into the log.

## Deploy

Run from `site/` with a clean checkout of `main`.

1. `npm ci`
2. The gate in `README.md` (lint, unit tests, build, `check`, dead code, duplicates, browser tests). All must pass.
3. `npm run build` (writes `dist/`) and `npm run build:functions` (writes `artefacts/functions/`).
4. Upload with the Pages direct-upload API for project `quotesdone-technologies`. A deployment sends the
   `dist` files, and the three Functions artefacts as extra form fields: `_worker.bundle`, `_routes.json` and
   `functions-filepath-routing-config.json`. Without them the form answers 404.
5. Deploy the Pages site first, then the sender Worker `qdt-contact` (see the README, "The contact form").
6. After the Worker upload, check that the `EMAIL` binding is still restricted to the one verified destination
   address. A new upload that omits the restriction leaves the binding open.
7. Check the live site: home page, `/contact`, one test enquiry (see below), `/privacy`, `/terms`.

Every production step is logged in `docs/HANDOVER.md` with its evidence.

## Rollback

The previous production deployment stays in the Pages project.

- Pages site: in the Cloudflare dashboard, open the project `quotesdone-technologies`, then Deployments. Open
  the last good production deployment and choose Rollback to this deployment (re-promote it). Check the home
  page and `/contact` in a browser.
- Worker: upload the previous Worker code again, then re-apply the `EMAIL` restriction and confirm `CONTACT_TO`
  is still set.

The rollback steps above are written from the owner's knowledge of the dashboard. Re-check the exact button
names against Cloudflare's current Pages documentation the first time a rollback is needed.

## Incident: the form stops delivering

Symptoms: visitors see "Could not send" or "may have been sent", or no enquiry reaches the mailbox.

1. Reproduce. Send one test enquiry from `/contact` with topic "Other", message "Test, please ignore", and
   your own address. Note which result page appears: `/contact/sent/`, `/contact/not-sent/` or
   `/contact/maybe-sent/`.
2. Read the logs for the Pages project and the Worker. The code writes one line per event with a request id.
   The events that point at a cause:
   - `contact.sender-unbound`: the Function has no `CONTACT_SENDER` binding (a deploy error).
   - `contact.rate-limit-unbound`: the Worker has no rate-limit binding (a deploy error).
   - `contact.send-failed` or `contact.send-timeout` (Worker): the e-mail was not sent. Check the next step.
   - `contact.sender-timeout`, `contact.sender-unreachable` or `contact.sender-answer-unreadable` (Function):
     the Function could not get a clean answer from the Worker.
   - `contact.rate-limited` alone is normal: a visitor sent more than 5 messages in a minute.
   - Every line carries the request id (the Cloudflare ray id). Use it to match the Function and Worker lines.
3. Check the Worker: `CONTACT_TO` is still set, the `EMAIL` binding is restricted to the verified destination,
   and Email Routing is enabled on `quotesdone-technologies.com`.
4. If a deploy came before the fault, roll back the last deployment (see Rollback), then test again.
5. Visitors who saw "may have been sent" should wait before they send again. Ask the owner to look in the
   mailbox, and in its spam folder, for the test and for real enquiries.
6. Record the cause and the fix in `docs/HANDOVER.md`.

Do not publish a private address on the site as a fallback. Tell the owner the form is down and what the
check showed; he decides any other channel.

## Limits to know

- The request limit is approximate: it is kept per Cloudflare location, and it fails open (a missing or slow
  limiter lets the request through and logs a warning).
- The sender never retries a send, so a timed-out enquiry may or may not have reached the mailbox.
