import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../../../workers/contact-sender/src/handler';
import type { Env, OutgoingEmail, RateLimitBinding } from '../../../workers/contact-sender/src/types';

const TO = 'inbox@example.test';
const IP = '203.0.113.7';
const NOW = new Date('2026-12-03T10:15:00.000Z');
const payload = { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'other', message: 'Hi there, friend.', privacy: true };

function limiter(success: boolean) {
  const limit = vi.fn<(options: { key: string }) => Promise<{ success: boolean }>>(async () => ({ success }));
  const binding: RateLimitBinding = { limit };
  return { binding, limit };
}

function makeEnv(rateLimit?: RateLimitBinding) {
  const send = vi.fn<(message: OutgoingEmail) => Promise<{ messageId: string }>>(async () => ({ messageId: 'm' }));
  const env: Env = { EMAIL: { send }, CONTACT_TO: TO, ...(rateLimit === undefined ? {} : { RATE_LIMIT: rateLimit }) };
  return { env, send };
}

const post = (headers: Record<string, string> = {}) =>
  new Request('https://contact-sender.internal/', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(payload),
  });

afterEach(() => vi.restoreAllMocks());

describe('contact sender rate limit', () => {
  it('sends when the visitor is under the limit, keyed on the IP', async () => {
    const { binding, limit } = limiter(true);
    const { env, send } = makeEnv(binding);
    const res = await handleRequest(post({ 'x-visitor-ip': IP }), env, () => NOW);
    expect(res.status).toBe(200);
    expect(limit).toHaveBeenCalledWith({ key: `ip:${IP}` });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('answers 429 rate-limited and sends nothing when the limit is hit', async () => {
    const { binding } = limiter(false);
    const { env, send } = makeEnv(binding);
    const res = await handleRequest(post({ 'x-visitor-ip': IP }), env, () => NOW);
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ ok: false, error: 'rate-limited' });
    expect(send).not.toHaveBeenCalled();
  });

  it('uses one shared key, with a warning, when the IP header is missing', async () => {
    const { binding, limit } = limiter(true);
    const { env } = makeEnv(binding);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await handleRequest(post({ 'x-request-id': 'ray-5' }), env, () => NOW);
    expect(limit).toHaveBeenCalledWith({ key: 'ip:shared' });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(warn.mock.calls[0]?.[0]))).toEqual({ level: 'warn', event: 'contact.rate-limit-shared-key', requestId: 'ray-5' });
    warn.mockClear();
    await handleRequest(post({ 'x-visitor-ip': IP }), env, () => NOW);
    expect(warn).not.toHaveBeenCalled();
  });

  it('still sends, with one structured warning, when the binding is absent', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { env, send } = makeEnv(undefined);
    const res = await handleRequest(post({ 'x-visitor-ip': IP }), env, () => NOW);
    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warn.mock.calls)).toContain('contact.rate-limit-unbound');
  });

  it('fails open, with a warning, when the limiter itself throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const binding: RateLimitBinding = { limit: vi.fn(async () => { throw new Error('limiter down'); }) };
    const { env, send } = makeEnv(binding);
    const res = await handleRequest(post({ 'x-visitor-ip': IP }), env, () => NOW);
    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    const text = JSON.stringify(warn.mock.calls);
    expect(text).toContain('contact.rate-limit-error');
    expect(text).not.toContain(IP);
    expect(text).not.toContain('limiter down');
  });

  it('waits 2 seconds for the limiter, then sends anyway with one warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.useFakeTimers();
    const binding: RateLimitBinding = { limit: vi.fn(() => new Promise<{ success: boolean }>(() => {})) };
    const { env, send } = makeEnv(binding);
    let res: Response | undefined;
    const pending = handleRequest(post({ 'x-visitor-ip': IP, 'x-request-id': 'ray-6' }), env, () => NOW).then((r) => (res = r));
    await vi.advanceTimersByTimeAsync(1_999);
    expect(send).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    vi.useRealTimers();
    expect(res?.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls.map((c) => JSON.parse(String(c[0])) as unknown)).toEqual([
      { level: 'warn', event: 'contact.rate-limit-timeout', requestId: 'ray-6', afterMs: 2000 },
    ]);
  });

  it('never puts the IP in the e-mail, a response or a log', async () => {
    const { binding } = limiter(false);
    const { env } = makeEnv(binding);
    const spies = ['log', 'warn', 'error'].map((m) => vi.spyOn(console, m as 'log').mockImplementation(() => {}));
    const limited = await handleRequest(post({ 'x-visitor-ip': IP }), env, () => NOW);
    const seen = JSON.stringify([await limited.text(), ...spies.map((s) => s.mock.calls)]);
    expect(seen).not.toContain(IP);
    const open = makeEnv({ limit: async () => ({ success: true }) });
    await handleRequest(post({ 'x-visitor-ip': IP }), open.env, () => NOW);
    expect(JSON.stringify(open.send.mock.calls)).not.toContain(IP);
  });
});
