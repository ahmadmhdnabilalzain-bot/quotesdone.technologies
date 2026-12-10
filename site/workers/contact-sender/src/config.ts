import { validateField, type ContactInput } from '../../../src/lib/contact-form.ts';
import { fail, ok } from './result';
import type { Env, Result } from './types';

/**
 * The receiving inbox from the CONTACT_TO secret. Missing or malformed means the Worker is not
 * configured. The value itself is never returned to callers.
 */
export function recipientFrom(env: Env): Result<string> {
  const to = env.CONTACT_TO?.trim() ?? '';
  if (to === '') return fail('not-configured');
  // Reuse the form's address rule; the other fields only satisfy the shape of the input.
  const probe: ContactInput = { name: '', email: to, company: '', topic: '', message: '', privacy: true, website: '' };
  if (validateField('email', probe) !== undefined) return fail('not-configured');
  return ok(to);
}
