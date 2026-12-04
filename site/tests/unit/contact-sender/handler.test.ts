import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../../../workers/contact-sender/src/handler';
import { deliver } from '../../../workers/contact-sender/src/send';
import type { Env, OutgoingEmail } from '../../../workers/contact-sender/src/types';

const TO = 'inbox@example.test';
const NOW = new Date('2026-12-03T10:15:00.000Z');
const payload = {
  name: 'Sara',
  email: 'sara@example.ae',
  company: '',
  topic: 'partnership',
  message: 'Hello there.',
  privacy: true,
};

type Send = (message: OutgoingEmail) => Promise<{ messageId: string }>;

function makeEnv(send = vi.fn<Send>(async () => ({ messageId: 'm1' }))) {
  return { env: { EMAIL: { send }, CONTACT_TO: TO } as Env, send };
}

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://contact-sender.internal/', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const run = (request: Request, env: Env) => handleRequest(request, env, () => NOW);

afterEach(() => vi.restoreAllMocks());

describe('contact sender', () => {
  it('sends one e-mail to CONTACT_TO and answers ok', async () => {
    const { env, send } = makeEnv();
    const res = await run(post(payload), env);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.lastCall?.[0]).toMatchObject({ to: TO, replyTo: 'sara@example.ae', subject: 'Website enquiry: Sara' });
  });

  it('answers 405 for methods other than POST', async () => {
    const { env, send } = makeEnv();
    const res = await run(new Request('https://x.internal/', { method: 'GET' }), env);
    expect(res.status).toBe(405);
    expect(send).not.toHaveBeenCalled();
  });

  it('answers 415 for a non-JSON body', async () => {
    const { env, send } = makeEnv();
    const req = new Request('https://x.internal/', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' });
    expect((await run(req, env)).status).toBe(415);
    expect(send).not.toHaveBeenCalled();
  });

  it('answers 413 for a body over the cap', async () => {
    const { env, send } = makeEnv();
    const res = await run(post({ ...payload, message: 'x'.repeat(60000) }), env);
    expect(res.status).toBe(413);
    expect(send).not.toHaveBeenCalled();
  });

  it('gives up when the mail service does not answer, logs it with the request id, sends once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const never = vi.fn<Send>(() => new Promise(() => {}));
    const mail = { to: TO, from: { email: 'a@b.cd', name: 'x' }, replyTo: 'c@d.ef', subject: 's', text: 't', html: 'h' };
    expect(await deliver({ send: never }, mail, 'ray-9', 20)).toBe('timeout');
    expect(never).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(error.mock.calls[0]?.[0]))).toEqual({
      level: 'error',
      event: 'contact.send-timeout',
      requestId: 'ray-9',
      afterMs: 20,
    });
  });

  it('answers 504 send-timeout, not send-failed, when the mail service is late', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.useFakeTimers();
    const { env } = makeEnv(vi.fn<Send>(() => new Promise(() => {})));
    let early: Response | undefined;
    const pending = run(post(payload), env).then((r) => (early = r));
    // A healthy send takes 7 to 8 seconds: 8 is far too soon to give up.
    await vi.advanceTimersByTimeAsync(19_999);
    expect(early).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    const res = await pending;
    vi.useRealTimers();
    expect(res.status).toBe(504);
    expect(await res.json()).toEqual({ ok: false, error: 'send-timeout' });
  });

  it('logs every outcome with a level, an event and the forwarded request id, never the visitor', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { env } = makeEnv();
    await run(post(payload, { 'x-request-id': '8abc123-DXB' }), env);
    await run(post({ ...payload, email: 'nope' }, { 'x-request-id': '8abc123-DXB' }), env);
    const lines = [...info.mock.calls, ...warn.mock.calls].map((call) => JSON.parse(String(call[0])) as Record<string, unknown>);
    expect(lines).toContainEqual({ level: 'info', event: 'contact.sent', requestId: '8abc123-DXB' });
    expect(lines).toContainEqual({ level: 'warn', event: 'contact.refused', requestId: '8abc123-DXB', error: 'invalid-message' });
    for (const line of lines) expect(Object.keys(line)).toEqual(expect.arrayContaining(['level', 'event', 'requestId']));
    expect(JSON.stringify(lines)).not.toMatch(/Sara|sara@|Hello|inbox@/);
  });

  it('validates again and answers 400 for a bad enquiry', async () => {
    const { env, send } = makeEnv();
    const res = await run(post({ ...payload, email: 'not-an-address' }), env);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid-message' });
    expect(send).not.toHaveBeenCalled();
  });

  it('answers 400 for an enquiry without the consent box', async () => {
    const { env, send } = makeEnv();
    expect((await run(post({ ...payload, privacy: false }), env)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it('answers 400 for JSON that does not parse', async () => {
    const { env } = makeEnv();
    expect((await run(post('{'), env)).status).toBe(400);
  });

  it('answers 503 not-configured when CONTACT_TO is missing', async () => {
    const { env, send } = makeEnv();
    const res = await run(post(payload), { EMAIL: env.EMAIL });
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: 'not-configured' });
    expect(send).not.toHaveBeenCalled();
  });

  it('answers 503 not-configured when CONTACT_TO is not an address', async () => {
    const { env, send } = makeEnv();
    expect((await run(post(payload), { ...env, CONTACT_TO: 'nobody' })).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it('maps a binding error to the stable code send-failed', async () => {
    const err = Object.assign(new Error('recipient plan restricted'), { code: 'E_RECIPIENT_PLAN_RESTRICTED' });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { env } = makeEnv(vi.fn(async () => { throw err; }));
    const res = await run(post(payload), env);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: 'send-failed' });
  });

  it('logs only the Cloudflare code, never the message text', async () => {
    const err = Object.assign(new Error(`refused for ${TO}`), { code: 'E_RECIPIENT_NOT_ALLOWED' });
    const { env } = makeEnv(vi.fn(async () => { throw err; }));
    const logs = vi.spyOn(console, 'error').mockImplementation(() => {});
    await run(post(payload), env);
    expect(logs).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(logs.mock.calls)).toContain('E_RECIPIENT_NOT_ALLOWED');
    expect(JSON.stringify(logs.mock.calls)).not.toContain(TO);
  });

  it('never puts the destination in any response or log', async () => {
    const err = Object.assign(new Error(`no route to ${TO}`), { code: 'E_X_Y' });
    const { env } = makeEnv(vi.fn(async () => { throw err; }));
    const spies = ['log', 'warn', 'error', 'info'].map((m) => vi.spyOn(console, m as 'log').mockImplementation(() => {}));
    const res = await run(post(payload), env);
    const seen = JSON.stringify([await res.text(), ...spies.map((s) => s.mock.calls)]);
    expect(seen).not.toContain(TO);
  });
});
