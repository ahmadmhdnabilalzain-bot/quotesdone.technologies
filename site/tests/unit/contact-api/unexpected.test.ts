import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost } from '../../../functions/api/contact';

// An unexpected throw inside the body reader stands in for any bug in the handler.
vi.mock('../../../functions/_shared/read-body', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../functions/_shared/read-body')>();
  return {
    ...actual,
    readBody: async (request: Request) => {
      if (request.headers.get('x-test-throw') !== null) throw new Error('internal detail, secret@example.com');
      return actual.readBody(request);
    },
  };
});

const SITE = 'https://quotesdone-technologies.ae';
const env = {};

const post = (type: string, headers: Record<string, string> = {}): Request =>
  new Request(`${SITE}/api/contact`, {
    method: 'POST',
    headers: { 'content-type': type, origin: SITE, 'cf-ray': 'abc123-LHR', 'x-test-throw': '1', ...headers },
    body: 'x',
  });

afterEach(() => vi.restoreAllMocks());

describe('POST /api/contact: unexpected failure', () => {
  it('answers a JSON post like a failed send, logs the request id and no detail', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await onRequestPost({ request: post('application/json'), env });
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: 'send-failed' });
    expect(errors).toHaveBeenCalledTimes(1);
    const line = String(errors.mock.calls[0]?.[0]);
    expect(line).toContain('"event":"contact.unexpected"');
    expect(line).toContain('"requestId":"abc123-LHR"');
    expect(line).not.toContain('internal detail');
    expect(line).not.toContain('secret@example.com');
  });

  it('answers a form post with 303 to the not-sent page, never raw JSON', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await onRequestPost({ request: post('application/x-www-form-urlencoded', { origin: SITE }), env });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe(`${SITE}/contact/not-sent/`);
    expect(res.headers.get('content-type')).toBeNull();
  });
});
