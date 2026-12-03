import { CONTACT_LIMITS, CONTACT_TOPICS } from '../../../src/lib/contact-form.ts';
import { MAX_SUBJECT_CHARS } from './limits';
import { escapeHtml, multiLine, oneLine } from './text';
import type { OutgoingEmail, SenderPayload } from './types';

/** The address the enquiry is sent from. It is a sending identity only: nobody reads replies to it. */
export const SENDER = { email: 'contact@quotesdone-technologies.com', name: 'QuotesDone Technologies website' } as const;

const SUBJECT_PREFIX = 'Website enquiry: ';

/** Builds the one e-mail for an enquiry. `to` is the receiving inbox. */
export function composeEmail(payload: SenderPayload, to: string, now: Date): OutgoingEmail {
  return {
    to,
    from: { ...SENDER },
    replyTo: payload.email,
    subject: subjectFor(payload),
    text: textBody(payload, now),
    html: htmlBody(payload, now),
  };
}

function subjectFor(payload: SenderPayload): string {
  return SUBJECT_PREFIX + oneLine(payload.name, MAX_SUBJECT_CHARS - SUBJECT_PREFIX.length);
}

/** The topic's label as the form shows it; an unknown value (never sent by the form) is shown as is. */
function topicLabel(topic: string): string {
  return CONTACT_TOPICS.find((option) => option.value === topic)?.label ?? topic;
}

/** The rows of the e-mail, as label and value pairs. Every value is one line and already cleaned. */
function rowsFor(payload: SenderPayload, now: Date): Array<[string, string]> {
  const rows: Array<[string, string]> = [
    ['Name', oneLine(payload.name, CONTACT_LIMITS.nameMax)],
    ['Email', oneLine(payload.email, CONTACT_LIMITS.emailMax)],
  ];
  if (payload.company !== '') rows.push(['Company', oneLine(payload.company, CONTACT_LIMITS.companyMax)]);
  rows.push(['Topic', topicLabel(payload.topic)]);
  rows.push(['Received (UTC)', now.toISOString()]);
  rows.push(['Consent', 'ticked on the website form, privacy notice linked there']);
  return rows;
}

function textBody(payload: SenderPayload, now: Date): string {
  const rows = rowsFor(payload, now).map(([label, value]) => `${label}: ${value}`);
  return [...rows, '', 'Message:', multiLine(payload.message, CONTACT_LIMITS.messageMax), ''].join('\n');
}

function htmlBody(payload: SenderPayload, now: Date): string {
  const rows = rowsFor(payload, now).map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`);
  const message = escapeHtml(multiLine(payload.message, CONTACT_LIMITS.messageMax));
  return [...rows, '<p><strong>Message:</strong></p>', `<p>${message.replace(/\r?\n/g, '<br>')}</p>`].join('\n');
}
