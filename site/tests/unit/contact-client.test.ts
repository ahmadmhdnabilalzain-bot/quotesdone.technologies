import { describe, expect, it } from 'vitest';
import { outcomeFor } from '../../src/lib/contact-client.ts';

describe('outcomeFor: what the form shows for each answer', () => {
  it('200 is sent', () => {
    expect(outcomeFor(200, { ok: true })).toEqual({ kind: 'sent' });
  });

  it('422 carries the per-field messages and ignores keys that are not fields', () => {
    const outcome = outcomeFor(422, { ok: false, errors: { name: 'Enter your name.', admin: 'x', privacy: 'Tick the box.' } });
    expect(outcome).toEqual({ kind: 'invalid', errors: { name: 'Enter your name.', privacy: 'Tick the box.' } });
  });

  it('422 without any usable message is a plain failure, never an empty error summary', () => {
    expect(outcomeFor(422, { ok: false })).toEqual({ kind: 'failed' });
    expect(outcomeFor(422, { ok: false, errors: { admin: 'x' } })).toEqual({ kind: 'failed' });
  });

  it('429 is rate-limited, with its own message', () => {
    expect(outcomeFor(429, { ok: false, error: 'rate-limited' })).toEqual({ kind: 'rate-limited' });
  });

  it('504 is a timeout, which is not the same as a failure: the message may have gone', () => {
    expect(outcomeFor(504, { ok: false, error: 'send-timeout' })).toEqual({ kind: 'timeout' });
  });

  it('every other status, and a body that is not JSON, is a plain failure', () => {
    for (const status of [400, 403, 405, 413, 415, 500, 502, 503]) {
      expect(outcomeFor(status, null), String(status)).toEqual({ kind: 'failed' });
    }
    expect(outcomeFor(502, 'html')).toEqual({ kind: 'failed' });
  });
});
