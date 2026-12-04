import { describe, expect, it } from 'vitest';
import { parsePayload } from '../../../workers/contact-sender/src/payload';

const base = {
  name: 'Sara',
  email: 'sara@example.ae',
  company: '',
  topic: 'product-enquiry',
  message: 'Hello there.',
  privacy: true,
};

describe('parsePayload', () => {
  it('accepts a valid enquiry and keeps only the fields the e-mail uses', () => {
    const parsed = parsePayload({ ...base, website: '', extra: 'x' });
    expect(parsed).toEqual({
      ok: true,
      value: { name: 'Sara', email: 'sara@example.ae', company: '', topic: 'product-enquiry', message: 'Hello there.' },
    });
  });

  it('rejects an enquiry without the consent box', () => {
    expect(parsePayload({ ...base, privacy: false })).toEqual({ ok: false, error: 'invalid-message' });
    expect(parsePayload({ ...base, privacy: undefined }).ok).toBe(false);
  });

  it('rejects a topic the form does not offer', () => {
    expect(parsePayload({ ...base, topic: 'sales' }).ok).toBe(false);
  });

  it('rejects an address with control characters or direction marks', () => {
    for (const email of ['sa\u0000ra@example.ae', 'sara@exam‮ple.ae', 'sara‎@example.ae', 'sara@example\u009F.ae']) {
      expect(parsePayload({ ...base, email }).ok, JSON.stringify(email)).toBe(false);
    }
    expect(parsePayload({ ...base, email: 'sara.khan+demo@example.ae' }).ok).toBe(true);
  });

  it('rejects a message with missing fields or a non-object body', () => {
    expect(parsePayload({})).toEqual({ ok: false, error: 'invalid-message' });
    expect(parsePayload('text')).toEqual({ ok: false, error: 'invalid-message' });
  });
});
