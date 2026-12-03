import { log, REQUEST_ID_HEADER, requestIdOf } from '../../../src/lib/server/log.ts';
import { composeEmail } from './compose';
import { recipientFrom } from './config';
import { parsePayload } from './payload';
import { admit } from './ratelimit';
import { failure, json } from './response';
import { readJson } from './read';
import { deliver } from './send';
import type { Env, SenderError } from './types';

/**
 * Answers one request from the Pages Function. `now` is passed in so the timestamp in the e-mail is
 * testable.
 */
export async function handleRequest(request: Request, env: Env, now: () => Date = () => new Date()): Promise<Response> {
  // The id the Pages Function took from the host, so both hops log alike.
  const requestId = requestIdOf(request, REQUEST_ID_HEADER);
  if (request.method !== 'POST') return failure('method-not-allowed');
  if (!(await admit(request, env, requestId))) return failure('rate-limited');
  const error = await attempt(request, env, now, requestId);
  if (error === null) {
    log('info', 'contact.sent', requestId);
    return json(200, { ok: true });
  }
  // A failed or timed-out send is logged where it happens, with its code.
  if (error !== 'send-failed' && error !== 'send-timeout') log('warn', 'contact.refused', requestId, { error });
  return failure(error);
}

/** Returns null when the e-mail was sent, otherwise the stable error. */
async function attempt(request: Request, env: Env, now: () => Date, requestId: string): Promise<SenderError | null> {
  const body = await readJson(request);
  if (!body.ok) return body.error;
  const payload = parsePayload(body.value);
  if (!payload.ok) return payload.error;
  const to = recipientFrom(env);
  if (!to.ok) return to.error;
  const mail = composeEmail(payload.value, to.value, now());
  const result = await deliver(env.EMAIL, mail, requestId);
  if (result === 'sent') return null;
  return result === 'timeout' ? 'send-timeout' : 'send-failed';
}
