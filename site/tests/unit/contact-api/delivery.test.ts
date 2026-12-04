import { describe, expect, it, vi, afterEach } from 'vitest';
import { onRequest, onRequestPost } from '../../../functions/api/contact';
import { forwardToSender } from '../../../functions/_shared/forward';
import type { Env, ServiceBinding } from '../../../functions/_shared/types';

const good = { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'product-enquiry', message: 'Hello there.', privacy: true };
const formGood = { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'product-enquiry', message: 'Hello there.', privacy: 'on' };
const SITE = 'https://quotesdone-technologies.ae';

interface Fake {
  binding: ServiceBinding;
  calls: unknown[];
}

/** A stand-in for the qdt-contact sender Worker behind its service binding. */
function fakeSender(reply: unknown = { ok: true }, status = 200): Fake {
  const calls: unknown[] = [];
  const binding: ServiceBinding = {
    fetch: vi.fn(async (request: Request) => {
      calls.push(await request.json());
      return Response.json(reply, { status });
    }),
  };
  return { binding, calls };
}

const jsonPost = (body: unknown, headers: Record<string, string> = {}): Request =>
  new Request(`${SITE}/api/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: SITE, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const formPost = (fields: Record<string, string>, headers: Record<string, string> = {}): Request =>
  new Request(`${SITE}/api/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', origin: SITE, ...headers },
    body: new URLSearchParams(fields).toString(),
  });

const send = (request: Request, env: Env) => onRequestPost({ request, env });

afterEach(() => vi.restoreAllMocks());

describe('POST /api/contact: delivery', () => {
  it('hands a valid enquiry to the sender and answers ok', async () => {
    const sender = fakeSender();
    const res = await send(jsonPost(good), { CONTACT_SENDER: sender.binding });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sender.calls).toEqual([
      { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'product-enquiry', message: 'Hello there.', privacy: true },
    ]);
  });

  it('never forwards the honeypot or the consent value as typed', async () => {
    const sender = fakeSender();
    await send(jsonPost({ ...good, website: '' }), { CONTACT_SENDER: sender.binding });
    expect(sender.calls[0]).not.toHaveProperty('website');
    expect(sender.calls[0]).not.toHaveProperty('privacyAccepted');
  });

  it('answers 503 not-configured when the sender binding is missing', async () => {
    const res = await send(jsonPost(good), {});
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: 'not-configured' });
  });

  it('answers 502 send-failed when the sender reports a failure or cannot be reached', async () => {
    const reported = await send(jsonPost(good), { CONTACT_SENDER: fakeSender({ ok: false, error: 'send-failed' }, 502).binding });
    expect(reported.status).toBe(502);
    const unreachable: ServiceBinding = { fetch: vi.fn(async () => { throw new Error('connection reset'); }) };
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await send(jsonPost(good), { CONTACT_SENDER: unreachable });
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: 'send-failed' });
  });

  it('answers 502 when the sender answers with something that is not its result', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const binding: ServiceBinding = { fetch: vi.fn(async () => new Response('<html>oops</html>', { status: 500 })) };
    expect((await send(jsonPost(good), { CONTACT_SENDER: binding })).status).toBe(502);
  });

  it('swallows honeypot submissions without calling the sender', async () => {
    const sender = fakeSender();
    const res = await send(jsonPost({ ...good, website: 'http://spam' }), { CONTACT_SENDER: sender.binding });
    expect(res.status).toBe(200);
    expect(sender.calls).toHaveLength(0);
  });

  it('answers 422 with a message per field and does not call the sender for invalid input', async () => {
    const sender = fakeSender();
    const res = await send(jsonPost({ name: '', email: 'x', message: '', topic: '', privacy: false }), { CONTACT_SENDER: sender.binding });
    expect(res.status).toBe(422);
    const body = (await res.json()) as { errors: Record<string, string> };
    expect(Object.keys(body.errors).sort()).toEqual(['email', 'message', 'name', 'privacy', 'topic']);
    expect(sender.calls).toHaveLength(0);
  });

  it('refuses a consent box that is not ticked, as JSON and as a form', async () => {
    const sender = fakeSender();
    const env = { CONTACT_SENDER: sender.binding };
    expect((await send(jsonPost({ ...good, privacy: false }), env)).status).toBe(422);
    const { privacy: _box, ...unticked } = formGood;
    void _box;
    expect((await send(formPost(unticked), env)).headers.get('location')).toBe(`${SITE}/contact/check-form/`);
    expect(sender.calls).toHaveLength(0);
  });

  it('rejects a body larger than the cap with 413 before sending', async () => {
    const sender = fakeSender();
    const res = await send(jsonPost({ ...good, message: 'x'.repeat(60 * 1024) }), { CONTACT_SENDER: sender.binding });
    expect(res.status).toBe(413);
    expect(sender.calls).toHaveLength(0);
  });

  it('rejects an oversize declared length even if the body is short', async () => {
    const sender = fakeSender();
    const res = await send(jsonPost(good, { 'content-length': String(10 * 1024 * 1024) }), { CONTACT_SENDER: sender.binding });
    expect(res.status).toBe(413);
    expect(sender.calls).toHaveLength(0);
  });

  it('answers 415 for a content type the form does not send', async () => {
    const sender = fakeSender();
    const req = new Request(`${SITE}/api/contact`, { method: 'POST', headers: { 'content-type': 'text/plain', origin: SITE }, body: 'hello' });
    expect((await send(req, { CONTACT_SENDER: sender.binding })).status).toBe(415);
    expect(sender.calls).toHaveLength(0);
  });

  it('answers 400 for JSON that does not parse', async () => {
    const sender = fakeSender();
    expect((await send(jsonPost('{'), { CONTACT_SENDER: sender.binding })).status).toBe(400);
    expect(sender.calls).toHaveLength(0);
  });

  it('answers 429 rate-limited when the sender says the visitor is limited', async () => {
    const sender = fakeSender({ ok: false, error: 'rate-limited' }, 429);
    const res = await send(jsonPost(good), { CONTACT_SENDER: sender.binding });
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ ok: false, error: 'rate-limited' });
  });

  it('a timeout is its own outcome: the mail may have gone', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const late = fakeSender({ ok: false, error: 'send-timeout' }, 504);
    const asJson = await send(jsonPost(good), { CONTACT_SENDER: late.binding });
    expect(asJson.status).toBe(504);
    expect(await asJson.json()).toEqual({ ok: false, error: 'send-timeout' });
    const asForm = await send(formPost(formGood), { CONTACT_SENDER: late.binding });
    expect(asForm.headers.get('location')).toBe(`${SITE}/contact/maybe-sent/`);
  });

  it('a client that drops mid-body gets bad-request, not a crash', async () => {
    const broken = () =>
      new ReadableStream<Uint8Array>({
        pull(controller) {
          controller.error(new Error('connection reset'));
        },
      });
    const request = (type: string) =>
      new Request(`${SITE}/api/contact`, {
        method: 'POST',
        headers: { 'content-type': type, origin: SITE },
        body: broken(),
        // @ts-expect-error duplex is required by Node for a streamed body
        duplex: 'half',
      });
    const env = { CONTACT_SENDER: fakeSender().binding };
    const asJson = await send(request('application/json'), env);
    expect(asJson.status).toBe(400);
    expect(await asJson.json()).toEqual({ ok: false, error: 'bad-request' });
    expect((await send(request('application/x-www-form-urlencoded'), env)).headers.get('location')).toBe(`${SITE}/contact/not-sent/`);
  });
});

describe('POST /api/contact: form posts with scripts off', () => {
  it('a form post must prove where it came from; without Origin or Sec-Fetch-Site it is refused', async () => {
    const bare = (headers: Record<string, string>) =>
      new Request(`${SITE}/api/contact`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
        body: new URLSearchParams(formGood).toString(),
      });
    const refused = [{}, { 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'none' }, { origin: 'https://evil.example' }];
    for (const headers of refused as Record<string, string>[]) {
      const sender = fakeSender();
      const res = await send(bare(headers), { CONTACT_SENDER: sender.binding });
      expect(res.status, JSON.stringify(headers)).toBe(403);
      expect(res.headers.get('content-type')).toMatch(/^text\/plain/);
      expect(res.headers.get('location')).toBeNull();
      expect(sender.calls).toHaveLength(0);
    }
    for (const headers of [{ origin: SITE }, { 'sec-fetch-site': 'same-origin' }] as Record<string, string>[]) {
      const res = await send(bare(headers), { CONTACT_SENDER: fakeSender().binding });
      expect(res.status, JSON.stringify(headers)).toBe(303);
    }
  });

  it('every form-path outcome is a redirect to one of the fixed result pages, never JSON', async () => {
    const env = { CONTACT_SENDER: fakeSender().binding };
    const pages = /^https:\/\/quotesdone-technologies\.ae\/contact\/(sent|check-form|not-sent|maybe-sent)\/$/;
    const big = 'x'.repeat(60 * 1024);
    const cases = [
      formPost({ ...formGood, message: big }),
      formPost({ ...formGood, topic: 'nonsense' }),
      formPost({ ...formGood, name: '' }),
    ];
    for (const request of cases) {
      const res = await send(request, env);
      expect(res.status).toBe(303);
      expect(res.headers.get('location')).toMatch(pages);
      expect(await res.text()).toBe('');
    }
    expect((await send(formPost({ ...formGood, message: big }), env)).headers.get('location')).toBe(`${SITE}/contact/not-sent/`);
  });

  it('gives the same verdict to the same input as JSON and as a form', async () => {
    const table: [string, Record<string, string>, number, string][] = [
      ['valid', {}, 200, 'sent'],
      ['no name', { name: '' }, 422, 'check-form'],
      ['bad address', { email: 'sara@' }, 422, 'check-form'],
      ['no message', { message: '  ' }, 422, 'check-form'],
      ['unknown topic', { topic: 'sales' }, 422, 'check-form'],
      ['privacy request', { topic: 'privacy-request' }, 200, 'sent'],
      ['honeypot', { website: 'http://spam' }, 200, 'sent'],
    ];
    for (const [label, change, status, page] of table) {
      const env = { CONTACT_SENDER: fakeSender().binding };
      const asJson = await send(jsonPost({ ...good, ...change }), env);
      expect(asJson.status, `json: ${label}`).toBe(status);
      const asForm = await send(formPost({ ...formGood, ...change }), env);
      expect(asForm.headers.get('location'), `form: ${label}`).toBe(`${SITE}/contact/${page}/`);
    }
  });

  it('refuses an address with control characters or direction marks, as JSON and as a form', async () => {
    const bad = ['sa\u0000ra@example.ae', 'sara@exam‮ple.ae', 'sara‏@example.ae', 'sara@example.ae\u007F'];
    for (const email of bad) {
      const sender = fakeSender();
      const env = { CONTACT_SENDER: sender.binding };
      expect((await send(jsonPost({ ...good, email }), env)).status, JSON.stringify(email)).toBe(422);
      expect((await send(formPost({ ...formGood, email }), env)).headers.get('location')).toBe(`${SITE}/contact/check-form/`);
      expect(sender.calls).toHaveLength(0);
    }
  });

  it('never answers 413 to the longest valid enquiry, in JSON or as a form', async () => {
    for (const char of ['\u0001', '€', 'ب', 'x']) {
      const longest = { ...good, name: char.repeat(120), company: char.repeat(120), message: `a${char.repeat(4998)}a` };
      const env = { CONTACT_SENDER: fakeSender().binding };
      expect((await send(jsonPost(longest), env)).status, `json ${char}`).toBe(200);
      const form = await send(formPost({ ...longest, privacy: 'on' }, { referer: `${SITE}/contact/` }), env);
      expect(form.headers.get('location'), `form ${char}`).toBe(`${SITE}/contact/sent/`);
    }
  });

  it('stops reading at the cap when no length is declared', async () => {
    let pulled = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(new Uint8Array(8 * 1024).fill(120));
      },
    });
    const req = new Request(`${SITE}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: SITE },
      body: stream,
      // @ts-expect-error duplex is required by Node for a streamed body
      duplex: 'half',
    });
    const sender = fakeSender();
    expect((await send(req, { CONTACT_SENDER: sender.binding })).status).toBe(413);
    expect(sender.calls).toHaveLength(0);
    expect(pulled).toBeLessThan(12);
  });
});

describe('POST /api/contact: origin and method', () => {
  it('refuses a post from another website and accepts one from the site, its names and its preview', async () => {
    const post = (headers: Record<string, string>) =>
      new Request(`${SITE}/api/contact`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(good) });
    const refused = [
      { origin: 'https://evil.example' },
      { origin: 'https://quotesdone-technologies.ae.evil.example' },
      { origin: 'http://quotesdone-technologies.ae' },
      { origin: 'null' },
      { 'sec-fetch-site': 'cross-site' },
      { origin: SITE, 'sec-fetch-site': 'cross-site' },
    ];
    for (const headers of refused as Record<string, string>[]) {
      const sender = fakeSender();
      const res = await send(post(headers), { CONTACT_SENDER: sender.binding });
      expect(res.status, JSON.stringify(headers)).toBe(403);
      expect(await res.json()).toEqual({ ok: false, error: 'cross-site' });
      expect(sender.calls).toHaveLength(0);
    }
    const accepted = [
      {},
      { origin: SITE, 'sec-fetch-site': 'same-origin' },
      { origin: 'https://www.quotesdone-technologies.ae' },
      { origin: 'https://quotesdone-technologies.com' },
      { origin: 'https://www.quotesdone-technologies.com' },
      { origin: 'https://quotesdone-technologies.pages.dev' },
      { 'sec-fetch-site': 'none' },
    ];
    for (const headers of accepted as Record<string, string>[]) {
      const res = await send(post(headers), { CONTACT_SENDER: fakeSender().binding });
      expect(res.status, JSON.stringify(headers)).toBe(200);
    }
  });

  it('answers 405 with Allow: POST for other methods, and marks every answer no-store', async () => {
    const res = await onRequest({ request: new Request(`${SITE}/api/contact`, { method: 'GET' }), env: {} });
    expect(res.status).toBe(405);
    expect(res.headers.get('allow')).toBe('POST');
    const ok = await send(jsonPost(good), { CONTACT_SENDER: fakeSender().binding });
    expect(ok.headers.get('cache-control')).toBe('no-store');
  });
});

describe('forwardToSender', () => {
  it('waits 25 seconds for the sender by default: longer than the sender own 20', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.useFakeTimers();
    let outcome: unknown;
    const fetch = vi.fn(() => new Promise<Response>(() => {}));
    const payload = { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'other', message: 'Hi there.', privacy: true as const };
    void forwardToSender({ fetch }, payload, null, 'ray-2').then((o) => {
      outcome = o;
    });
    await vi.advanceTimersByTimeAsync(24_999);
    expect(outcome).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(outcome).toEqual({ ok: false, error: 'send-timeout' });
    vi.useRealTimers();
  });

  it('gives up on a sender that does not answer, aborts it, logs it, and does not retry', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const aborted: boolean[] = [];
    const fetch = vi.fn((request: Request) => {
      request.signal.addEventListener('abort', () => aborted.push(true));
      return new Promise<Response>(() => {});
    });
    const payload = { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'other', message: 'Hi there.', privacy: true as const };
    const outcome = await forwardToSender({ fetch }, payload, null, 'ray-1', 20);
    expect(outcome).toEqual({ ok: false, error: 'send-timeout' });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(aborted).toEqual([true]);
    expect(JSON.parse(String(error.mock.calls[0]?.[0]))).toEqual({ level: 'error', event: 'contact.sender-timeout', requestId: 'ray-1', afterMs: 20 });
  });

  it('logs an unreadable answer with the request id and nothing the visitor typed', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const binding: ServiceBinding = { fetch: vi.fn(async () => new Response('<html>bad gateway</html>', { status: 502 })) };
    const res = await send(jsonPost(good, { 'cf-ray': '8abc123-DXB' }), { CONTACT_SENDER: binding });
    expect(res.status).toBe(502);
    expect(JSON.parse(String(error.mock.calls[0]?.[0]))).toEqual({ level: 'error', event: 'contact.sender-answer-unreadable', requestId: '8abc123-DXB', status: 502 });
    expect(JSON.stringify(error.mock.calls)).not.toMatch(/Sara|sara@|Hello/);
  });

  it('forwards the visitor IP in a header only when the request has one', async () => {
    const seen: Array<string | null> = [];
    const binding: ServiceBinding = {
      fetch: vi.fn(async (request: Request) => {
        seen.push(request.headers.get('x-visitor-ip'));
        return Response.json({ ok: true });
      }),
    };
    await send(jsonPost(good, { 'cf-connecting-ip': '203.0.113.7' }), { CONTACT_SENDER: binding });
    await send(jsonPost(good), { CONTACT_SENDER: binding });
    expect(seen).toEqual(['203.0.113.7', null]);
  });
});
