/**
 * Maps the contact endpoint's answer to what the form shows. Pure: the form script calls it after
 * the request, and the unit tests call it directly. Any answer not listed here is a plain failure.
 */
import { CONTACT_FIELDS, type ContactErrors } from './contact-form.ts';

export type SendOutcome =
  | { kind: 'sent' }
  | { kind: 'invalid'; errors: ContactErrors }
  | { kind: 'rate-limited' }
  | { kind: 'timeout' }
  | { kind: 'failed' };

export function outcomeFor(status: number, body: unknown): SendOutcome {
  if (status === 200) return { kind: 'sent' };
  if (status === 422) {
    const errors = errorsIn(body);
    return Object.keys(errors).length > 0 ? { kind: 'invalid', errors } : { kind: 'failed' };
  }
  if (status === 429) return { kind: 'rate-limited' };
  // The server gave up waiting for the mail service: the message may still have been sent.
  if (status === 504) return { kind: 'timeout' };
  return { kind: 'failed' };
}

/** The per-field messages of a 422 answer. Unknown keys are ignored. */
function errorsIn(body: unknown): ContactErrors {
  const errors: ContactErrors = {};
  const raw = typeof body === 'object' && body !== null && 'errors' in body ? body.errors : undefined;
  if (typeof raw !== 'object' || raw === null) return errors;
  for (const field of CONTACT_FIELDS) {
    const message = (raw as Record<string, unknown>)[field];
    if (typeof message === 'string') errors[field] = message;
  }
  return errors;
}
