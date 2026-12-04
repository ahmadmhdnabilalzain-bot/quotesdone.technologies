import { describe, expect, it } from 'vitest';
import { CONTACT_LIMITS, normaliseContact, validateContact, validateField } from '../../src/lib/contact-form.ts';
import { MAX_BODY_BYTES } from '../../src/lib/server/body.ts';

const raw = {
  name: '  Layla ',
  email: ' layla@example.com ',
  company: ' Acme ',
  topic: 'partnership',
  message: ' Hello there. ',
  privacy: 'on',
  website: '',
};

describe('normaliseContact', () => {
  it('trims text and reads the form checkbox as ticked for "on"', () => {
    expect(normaliseContact(raw)).toEqual({
      name: 'Layla',
      email: 'layla@example.com',
      company: 'Acme',
      topic: 'partnership',
      message: 'Hello there.',
      privacy: true,
      website: '',
    });
  });

  it('reads the script payload field privacyAccepted as ticked', () => {
    expect(normaliseContact({ ...raw, privacy: undefined, privacyAccepted: true }).privacy).toBe(true);
  });

  it('counts the box as unticked for anything other than true, "on" or privacyAccepted true', () => {
    for (const privacy of [false, undefined, '', 'true', 'yes', 1]) {
      expect(normaliseContact({ ...raw, privacy }).privacy, String(privacy)).toBe(false);
    }
  });

  it('turns non-string values into empty text', () => {
    const input = normaliseContact({ name: 3, email: null, company: [], topic: {}, message: undefined, website: 9 });
    expect(input).toMatchObject({ name: '', email: '', company: '', topic: '', message: '', website: '' });
  });

  it('makes a complete form valid', () => {
    expect(validateContact(normaliseContact(raw))).toEqual({ valid: true, errors: {} });
  });
});

describe('address safety', () => {
  it('refuses control characters and direction marks in the address', () => {
    for (const email of ['sa\u0000ra@example.com', 'sara@exam‮ple.com', 'sara‏@example.com', 'sara­@example.com']) {
      expect(validateField('email', { ...normaliseContact(raw), email }), JSON.stringify(email)).toBeDefined();
    }
  });
});

describe('limits behind the server body cap', () => {
  it('sizes the cap to hold the longest valid text in a form post', () => {
    const textChars = CONTACT_LIMITS.nameMax + CONTACT_LIMITS.companyMax + CONTACT_LIMITS.emailMax + CONTACT_LIMITS.messageMax;
    expect(MAX_BODY_BYTES).toBeGreaterThanOrEqual(textChars * 9);
    expect(MAX_BODY_BYTES).toBeLessThan(64 * 1024);
  });
});
