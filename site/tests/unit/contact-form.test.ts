import { describe, expect, it } from 'vitest';
import {
  CONTACT_ERRORS,
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  isHoneypotFilled,
  toPayload,
  validateContact,
  validateField,
  type ContactInput,
} from '../../src/lib/contact-form.ts';

const valid: ContactInput = {
  name: 'Layla Haddad',
  email: 'layla@example.com',
  company: '',
  topic: 'product-enquiry',
  message: 'We would like to know more about the product.',
  privacy: true,
  website: '',
};

const withChange = (change: Partial<ContactInput>): ContactInput => ({ ...valid, ...change });

describe('contact form: required fields', () => {
  it('accepts a complete, valid submission', () => {
    expect(validateContact(valid)).toEqual({ valid: true, errors: {} });
  });

  it('reports every required field when the form is submitted empty', () => {
    const result = validateContact({ name: '', email: '', company: '', topic: '', message: '', privacy: false, website: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual({
      name: CONTACT_ERRORS.nameRequired,
      email: CONTACT_ERRORS.emailRequired,
      topic: CONTACT_ERRORS.topicRequired,
      message: CONTACT_ERRORS.messageRequired,
      privacy: CONTACT_ERRORS.privacyRequired,
    });
  });

  it('treats whitespace-only required text as empty', () => {
    expect(validateField('name', withChange({ name: '   ' }))).toBe(CONTACT_ERRORS.nameRequired);
    expect(validateField('message', withChange({ message: '\n\t ' }))).toBe(CONTACT_ERRORS.messageRequired);
  });

  it('rejects a name longer than the limit', () => {
    expect(validateField('name', withChange({ name: 'a'.repeat(CONTACT_LIMITS.nameMax + 1) }))).toBe(CONTACT_ERRORS.nameTooLong);
    expect(validateField('name', withChange({ name: 'a'.repeat(CONTACT_LIMITS.nameMax) }))).toBeUndefined();
  });
});

describe('contact form: email shape', () => {
  it.each(['layla@example.com', 'a.b+c@sub.example.ae', 'x@y.co', 'first.last+tag@sub.example.ae', "o'neil@example.ae", 'a!#$%&*+/=?^_{|}~-b@x-y.example.ae'])('accepts %s', (email) => {
    expect(validateField('email', withChange({ email }))).toBeUndefined();
  });

  it.each([
    'layla',
    'layla@',
    '@example.com',
    'layla@example',
    'layla@example.c',
    'la yla@example.com',
    'a@b@c.com',
    'x@a.b>,bcc:c.tld',
    'a@b.c;d@e.fg',
    '"a b"@c.de',
    'a@b.c<x>',
    'a@-b.com',
    'a@b..com',
    'a@exa_mple.com',
    'a(b)@c.de',
    'a,b@c.de',
    'ünal@example.ae',
    'a@ex\u0430mple.ae',
  ])(
    'rejects %s',
    (email) => {
      expect(validateField('email', withChange({ email }))).toBe(CONTACT_ERRORS.emailInvalid);
    },
  );

  it('reports a well-formed address over 254 characters as too long, not as malformed', () => {
    const long = `${'a'.repeat(250)}@b.co`;
    expect(validateField('email', withChange({ email: long }))).toBe(CONTACT_ERRORS.emailTooLong);
  });

  it('trims surrounding spaces before checking', () => {
    expect(validateField('email', withChange({ email: '  layla@example.com  ' }))).toBeUndefined();
  });

  it('rejects an address over the length limit', () => {
    const long = `${'a'.repeat(250)}@x.co`;
    expect(validateField('email', withChange({ email: long }))).toBe(CONTACT_ERRORS.emailTooLong);
  });
});

describe('contact form: company is optional', () => {
  it('accepts an empty company', () => {
    expect(validateField('company', withChange({ company: '' }))).toBeUndefined();
  });

  it('rejects a company name over the limit', () => {
    expect(validateField('company', withChange({ company: 'c'.repeat(CONTACT_LIMITS.companyMax + 1) }))).toBe(CONTACT_ERRORS.companyTooLong);
  });
});

describe('contact form: topic', () => {
  it('lists the five allowed topics in order, the privacy request last', () => {
    expect(CONTACT_TOPICS.map((t) => t.value)).toEqual(['product-enquiry', 'custom-software', 'partnership', 'other', 'privacy-request']);
    expect(CONTACT_TOPICS.map((t) => t.label)).toEqual(['Product enquiry', 'Custom software', 'Partnership', 'Other', 'Privacy request']);
  });

  it('accepts every allowed topic', () => {
    for (const topic of CONTACT_TOPICS) {
      expect(validateField('topic', withChange({ topic: topic.value }))).toBeUndefined();
    }
  });

  it('rejects an empty topic as required and an unknown topic as invalid', () => {
    expect(validateField('topic', withChange({ topic: '' }))).toBe(CONTACT_ERRORS.topicRequired);
    expect(validateField('topic', withChange({ topic: 'software-solution' }))).toBe(CONTACT_ERRORS.topicInvalid);
  });
});

describe('contact form: message length', () => {
  it('requires at least the minimum number of characters after trimming', () => {
    const nine = 'a'.repeat(CONTACT_LIMITS.messageMin - 1);
    const ten = 'a'.repeat(CONTACT_LIMITS.messageMin);
    expect(validateField('message', withChange({ message: nine }))).toBe(CONTACT_ERRORS.messageTooShort);
    expect(validateField('message', withChange({ message: `   ${nine}   ` }))).toBe(CONTACT_ERRORS.messageTooShort);
    expect(validateField('message', withChange({ message: ten }))).toBeUndefined();
  });

  it('counts characters, not bytes, so accented text is measured fairly', () => {
    // Ten characters of Arabic script are 20 UTF-16 code units in some cases; still ten characters.
    expect(validateField('message', withChange({ message: 'ملاحظات مهمة' }))).toBeUndefined();
  });

  it('rejects a message over the maximum', () => {
    expect(validateField('message', withChange({ message: 'a'.repeat(CONTACT_LIMITS.messageMax + 1) }))).toBe(CONTACT_ERRORS.messageTooLong);
  });
});

describe('contact form: privacy acknowledgement', () => {
  it('must be ticked', () => {
    expect(validateField('privacy', withChange({ privacy: false }))).toBe(CONTACT_ERRORS.privacyRequired);
    expect(validateField('privacy', withChange({ privacy: true }))).toBeUndefined();
  });
});

describe('contact form: honeypot', () => {
  it('is not filled for a person', () => {
    expect(isHoneypotFilled('')).toBe(false);
    expect(isHoneypotFilled('   ')).toBe(false);
  });

  it('is filled for a bot', () => {
    expect(isHoneypotFilled('http://spam.example')).toBe(true);
  });

  it('does not affect validation of the visible fields', () => {
    expect(validateContact(withChange({ website: 'filled' })).valid).toBe(true);
  });
});

describe('contact form: payload', () => {
  it('trims text, keeps the topic and never includes the honeypot', () => {
    const payload = toPayload(withChange({ name: '  Layla ', email: ' layla@example.com ', company: ' Acme ', message: '  Hello there.  ', website: 'x' }));
    expect(payload).toEqual({
      name: 'Layla',
      email: 'layla@example.com',
      company: 'Acme',
      topic: 'product-enquiry',
      message: 'Hello there.',
      privacyAccepted: true,
    });
    expect(payload).not.toHaveProperty('website');
  });
});

describe('contact form: field list', () => {
  it('validates each field in the documented order', () => {
    expect(CONTACT_FIELDS).toEqual(['name', 'email', 'company', 'topic', 'message', 'privacy']);
  });
});
