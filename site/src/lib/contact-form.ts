/**
 * Contact form rules. Pure functions with no DOM access: the form script (components/contact)
 * and the unit tests (tests/unit/contact-form.test.ts) both use them.
 *
 * Messages are plain English and appear next to their field with an "Error:" prefix. Keep them
 * short, specific and free of the banned words in docs/website/v2-plan.md.
 */

export const CONTACT_TOPICS = [
  { value: 'product-enquiry', label: 'Product enquiry' },
  { value: 'custom-software', label: 'Custom software' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'other', label: 'Other' },
  { value: 'privacy-request', label: 'Privacy request' },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]['value'];

export const CONTACT_LIMITS = {
  nameMax: 120,
  companyMax: 120,
  emailMax: 254,
  messageMin: 10,
  messageMax: 5000,
} as const;

/** Fields that can show an error, in the order they appear on the form. */
export const CONTACT_FIELDS = ['name', 'email', 'company', 'topic', 'message', 'privacy'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];

export interface ContactInput {
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  /** The privacy checkbox. */
  privacy: boolean;
  /** Honeypot. Hidden from people; a bot that fills it in is treated as accepted and nothing is sent. */
  website: string;
}

export type ContactErrors = Partial<Record<ContactField, string>>;

export interface ContactValidation {
  valid: boolean;
  errors: ContactErrors;
}

/** The payload POSTed as JSON when an endpoint is configured. The honeypot is never sent. */
export interface ContactPayload {
  name: string;
  email: string;
  company: string;
  topic: ContactTopic;
  message: string;
  privacyAccepted: true;
}

export const CONTACT_ERRORS = {
  nameRequired: 'Enter your name.',
  nameTooLong: `Keep your name under ${CONTACT_LIMITS.nameMax} characters.`,
  emailRequired: 'Enter your work email address.',
  emailInvalid: 'Enter an email address in the form name@company.com.',
  emailTooLong: `Keep your email address under ${CONTACT_LIMITS.emailMax} characters.`,
  companyTooLong: `Keep the company name under ${CONTACT_LIMITS.companyMax} characters.`,
  topicRequired: 'Choose what you are contacting us about.',
  topicInvalid: 'Choose one of the options in the list.',
  messageRequired: 'Enter a message.',
  messageTooShort: `Make your message at least ${CONTACT_LIMITS.messageMin} characters.`,
  messageTooLong: `Keep your message under ${CONTACT_LIMITS.messageMax} characters.`,
  privacyRequired: 'Tick the box to agree, so we can answer your enquiry.',
} as const;

/** Local part: ASCII letters, digits and the dot-atom specials. No space, quote, comma, angle bracket or colon. */
const EMAIL_LOCAL = /^[A-Za-z0-9.!#$%&'*+/=?^_{|}~-]+$/;
/** One domain label: letters, digits and inner hyphens. */
const EMAIL_LABEL = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
const EMAIL_TLD = /^[A-Za-z]{2,}$/;
/** Printable ASCII with no space: refuses control characters, bidi marks and look-alike Unicode in one check. */
const PRINTABLE_ASCII_NO_SPACE = /^[\x21-\x7E]+$/;

/**
 * The one address rule, used by the form in the browser and by the function on the server. Stricter
 * than a general mail parser on purpose: anything that could smuggle a second recipient or a header
 * into the reply-to is refused. Deliverability is the inbox's job, not the form's.
 */
function isPlausibleEmail(value: string): boolean {
  if (value.length > CONTACT_LIMITS.emailMax || !PRINTABLE_ASCII_NO_SPACE.test(value)) return false;
  const at = value.lastIndexOf('@');
  if (at <= 0) return false;
  const local = value.slice(0, at);
  const labels = value.slice(at + 1).split('.');
  if (!EMAIL_LOCAL.test(local) || labels.length < 2) return false;
  const tld = labels.pop() ?? '';
  return EMAIL_TLD.test(tld) && labels.every((label) => EMAIL_LABEL.test(label));
}

/** Length in characters as a person counts them (code points, so emoji count once). */
function charCount(text: string): number {
  return [...text].length;
}

/** True when the honeypot field has any content. */
export function isHoneypotFilled(website: string): boolean {
  return website.trim().length > 0;
}

/** Validates one field. Returns the error message, or undefined when the field is acceptable. */
export function validateField(field: ContactField, input: ContactInput): string | undefined {
  switch (field) {
    case 'name': {
      const value = input.name.trim();
      if (value.length === 0) return CONTACT_ERRORS.nameRequired;
      if (charCount(value) > CONTACT_LIMITS.nameMax) return CONTACT_ERRORS.nameTooLong;
      return undefined;
    }
    case 'email': {
      const value = input.email.trim();
      if (value.length === 0) return CONTACT_ERRORS.emailRequired;
      if (charCount(value) > CONTACT_LIMITS.emailMax) return CONTACT_ERRORS.emailTooLong;
      if (!isPlausibleEmail(value)) return CONTACT_ERRORS.emailInvalid;
      return undefined;
    }
    case 'company': {
      // Optional: empty is fine. Only the length is checked.
      if (charCount(input.company.trim()) > CONTACT_LIMITS.companyMax) return CONTACT_ERRORS.companyTooLong;
      return undefined;
    }
    case 'topic': {
      if (input.topic.length === 0) return CONTACT_ERRORS.topicRequired;
      if (!CONTACT_TOPICS.some((topic) => topic.value === input.topic)) return CONTACT_ERRORS.topicInvalid;
      return undefined;
    }
    case 'message': {
      const value = input.message.trim();
      if (value.length === 0) return CONTACT_ERRORS.messageRequired;
      const length = charCount(value);
      if (length < CONTACT_LIMITS.messageMin) return CONTACT_ERRORS.messageTooShort;
      if (length > CONTACT_LIMITS.messageMax) return CONTACT_ERRORS.messageTooLong;
      return undefined;
    }
    case 'privacy':
      return input.privacy === true ? undefined : CONTACT_ERRORS.privacyRequired;
  }
}

/**
 * Reads the raw body of a request (JSON from the page script, or a plain form post) into the
 * input shape. Non-string values become empty; a checkbox counts as ticked only for `true` (script)
 * or `"on"` (a browser's form post).
 */
export function normaliseContact(raw: Record<string, unknown>): ContactInput {
  const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
  return {
    name: text(raw.name),
    email: text(raw.email),
    company: text(raw.company),
    topic: text(raw.topic),
    message: text(raw.message),
    privacy: raw.privacy === true || raw.privacy === 'on' || raw.privacyAccepted === true,
    website: text(raw.website),
  };
}

/** Validates the whole form. The honeypot is checked separately with isHoneypotFilled. */
export function validateContact(input: ContactInput): ContactValidation {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const message = validateField(field, input);
    if (message !== undefined) errors[field] = message;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

/** Builds the JSON payload from a valid input. Call only after validateContact reports valid. */
export function toPayload(input: ContactInput): ContactPayload {
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company.trim(),
    topic: input.topic as ContactTopic,
    message: input.message.trim(),
    privacyAccepted: true,
  };
}
