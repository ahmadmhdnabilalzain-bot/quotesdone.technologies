/**
 * Cloudflare Pages Function: POST /api/contact
 *
 * Validates the contact form, then hands the enquiry to the qdt-contact sender Worker through the
 * CONTACT_SENDER service binding. The receiving address lives on that Worker, never here.
 *
 * The page script posts JSON and reads a JSON answer. With scripts off the browser posts the form
 * itself: the same checks run, and every answer is a redirect to a result page (a cross-site post
 * alone gets one plain line of text).
 */
import { isHoneypotFilled, normaliseContact, validateContact } from '../../src/lib/contact-form.ts';
import { log, requestIdOf } from '../../src/lib/server/log.ts';
import { forwardToSender } from '../_shared/forward';
import { json } from '../_shared/json';
import { isFormPost, readBody } from '../_shared/read-body';
import { fromThisSite } from '../_shared/same-site';
import type { Env } from '../_shared/types';

interface Context {
  request: Request;
  env: Env;
}

/** The result pages a form post is sent to. */
type ResultPage = 'sent' | 'check-form' | 'not-sent' | 'maybe-sent';

/** What happened, as a status with a JSON body and as a result page. */
interface Outcome {
  status: number;
  body: Record<string, unknown>;
  page: ResultPage;
}

const SENDER_STATUS = {
  'rate-limited': 429,
  'not-configured': 503,
  'send-failed': 502,
  'send-timeout': 504,
} as const;

const SENT: Outcome = { status: 200, body: { ok: true }, page: 'sent' };

const failed = (status: number, error: string): Outcome => ({
  status,
  body: { ok: false, error },
  // A timeout is not "not sent": the mail may have gone.
  page: error === 'send-timeout' ? 'maybe-sent' : 'not-sent',
});

export async function onRequestPost(context: Context): Promise<Response> {
  const requestId = requestIdOf(context.request);
  try {
    return await respond(context, requestId);
  } catch {
    // The detail stays out of the log: it can carry a visitor's text. The request id is enough to find it.
    log('error', 'contact.unexpected', requestId);
    return failedResponse(context.request);
  }
}

/** The answer to an unexpected failure: the same as a failed send, so the visitor is never told "sent". */
function failedResponse(request: Request): Response {
  if (!isFormPost(request)) return json(502, { ok: false, error: 'send-failed' });
  return new Response(null, {
    status: 303,
    headers: { location: new URL('/contact/not-sent/', request.url).href, 'cache-control': 'no-store' },
  });
}

async function respond({ request, env }: Context, requestId: string): Promise<Response> {
  const form = isFormPost(request);
  // Another website must not be able to post in a visitor's name. This is the one form-path refusal
  // that is not a redirect: sending another site's visitor to our pages would be wrong.
  if (!fromThisSite(request, form)) {
    log('warn', 'contact.cross-site', requestId);
    if (!form) return json(403, { ok: false, error: 'cross-site' });
    return new Response('This form can only be sent from the QuotesDone Technologies website.\n', {
      status: 403,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  const outcome = await handle(request, env, requestId);
  if (!form) return json(outcome.status, outcome.body);
  // A form post gets a page, never raw JSON. 303: the browser follows with GET.
  const to = new URL(`/contact/${outcome.page}/`, request.url);
  return new Response(null, { status: 303, headers: { location: to.href, 'cache-control': 'no-store' } });
}

async function handle(request: Request, env: Env, requestId: string): Promise<Outcome> {
  const body = await readBody(request);
  if (!body.ok) return failed(body.status, body.error);
  const input = normaliseContact(body.raw);
  // Honeypot: real visitors never fill this field. The answer is the normal one, and nothing is sent.
  if (isHoneypotFilled(input.website)) return SENT;
  const { errors } = validateContact(input);
  if (Object.keys(errors).length > 0) {
    return { status: 422, body: { ok: false, errors }, page: 'check-form' };
  }
  if (env.CONTACT_SENDER === undefined) {
    log('error', 'contact.sender-unbound', requestId);
    return failed(503, 'not-configured');
  }
  const outcome = await forwardToSender(
    env.CONTACT_SENDER,
    {
      name: input.name,
      email: input.email,
      company: input.company,
      topic: input.topic,
      message: input.message,
      privacy: true,
    },
    request.headers.get('cf-connecting-ip'),
    requestId,
  );
  if (outcome.ok) return SENT;
  return failed(SENDER_STATUS[outcome.error], outcome.error);
}

/** Every method other than POST. */
export function onRequest(context: Context): Promise<Response> | Response {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json(405, { ok: false, error: 'method-not-allowed' }, { allow: 'POST' });
}
