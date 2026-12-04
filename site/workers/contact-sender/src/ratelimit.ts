import { log } from '../../../src/lib/server/log.ts';
import { LATE, within } from '../../../src/lib/server/within.ts';
import type { Env } from './types';

/** Set by the Pages Function from the visitor's CF-Connecting-IP. */
const VISITOR_IP_HEADER = 'x-visitor-ip';

const SHARED_KEY = 'ip:shared';

/** How long the limiter may take before the request goes ahead without it. */
const LIMITER_TIMEOUT_MS = 2_000;

/**
 * True when the visitor may send. The IP is only ever used as a key: it is never logged or written
 * to the e-mail.
 *
 * The limit fails OPEN, on purpose: without the binding, or when the binding errors or does not
 * answer in time, the request proceeds and a warning (no IP) is logged. A missing limiter must not
 * stop a real enquiry; the honeypot, the consent box and the origin check still stand.
 */
export async function admit(request: Request, env: Env, requestId: string): Promise<boolean> {
  if (env.RATE_LIMIT === undefined) {
    log('warn', 'contact.rate-limit-unbound', requestId);
    return true;
  }
  const key = keyFor(request);
  // No visitor address reached us: all such requests share one bucket.
  if (key === SHARED_KEY) log('warn', 'contact.rate-limit-shared-key', requestId);
  try {
    const answer = await within(env.RATE_LIMIT.limit({ key }), LIMITER_TIMEOUT_MS);
    if (answer === LATE) {
      log('warn', 'contact.rate-limit-timeout', requestId, { afterMs: LIMITER_TIMEOUT_MS });
      return true;
    }
    if (!answer.success) log('warn', 'contact.rate-limited', requestId);
    return answer.success;
  } catch (err) {
    log('warn', 'contact.rate-limit-error', requestId, { error: err instanceof Error ? err.name : 'unknown' });
    return true;
  }
}

function keyFor(request: Request): string {
  const ip = request.headers.get(VISITOR_IP_HEADER)?.trim() ?? '';
  return ip === '' ? SHARED_KEY : `ip:${ip}`;
}
