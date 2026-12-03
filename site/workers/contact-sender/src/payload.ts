import { normaliseContact, validateContact } from '../../../src/lib/contact-form.ts';
import { fail, ok } from './result';
import type { Result, SenderPayload } from './types';

/** Checks the forwarded enquiry again: the Pages Function is not trusted to have done it. */
export function parsePayload(raw: unknown): Result<SenderPayload> {
  if (typeof raw !== 'object' || raw === null) return fail('invalid-message');
  const input = normaliseContact(raw as Record<string, unknown>);
  // The honeypot is the Function's business; the consent box and every field must pass here too.
  if (Object.keys(validateContact(input).errors).length > 0) return fail('invalid-message');
  const { name, email, company, topic, message } = input;
  return ok({ name, email, company, topic, message });
}
