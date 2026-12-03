import { describe, expect, it } from 'vitest';
import { composeEmail, SENDER } from '../../../workers/contact-sender/src/compose';
import type { SenderPayload } from '../../../workers/contact-sender/src/types';

const NOW = new Date('2026-12-03T10:15:00.000Z');
const TO = 'inbox@example.test';
const payload: SenderPayload = {
  name: 'Sara Khan',
  email: 'sara@example.ae',
  company: 'Khan Trading',
  topic: 'custom-software',
  message: 'We need a quote system.\nCan we talk?',
};

describe('composeEmail', () => {
  it('sends from the website sender to the configured inbox, replying to the visitor', () => {
    const mail = composeEmail(payload, TO, NOW);
    expect(mail.from).toEqual({ email: 'contact@quotesdone-technologies.com', name: 'QuotesDone Technologies website' });
    expect(SENDER.email).toBe('contact@quotesdone-technologies.com');
    expect(mail.to).toBe(TO);
    expect(mail.replyTo).toBe('sara@example.ae');
  });

  it('puts the visitor name in the subject', () => {
    expect(composeEmail(payload, TO, NOW).subject).toBe('Website enquiry: Sara Khan');
  });

  it('names the topic in the body with its label', () => {
    const { text, html } = composeEmail(payload, TO, NOW);
    expect(text).toContain('Topic: Custom software');
    expect(html).toContain('<strong>Topic:</strong> Custom software');
  });

  it('includes the company only when one was given', () => {
    expect(composeEmail(payload, TO, NOW).text).toContain('Company: Khan Trading');
    expect(composeEmail({ ...payload, company: '' }, TO, NOW).text).not.toContain('Company:');
  });

  it('records the consent in words and no IP address', () => {
    const mail = composeEmail(payload, TO, NOW);
    expect(mail.text).toContain('Consent: ticked on the website form');
    expect(`${mail.text}${mail.html}${mail.subject}`).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b|\bIP\b/);
  });

  it('keeps a header-injection attempt in the name on one line', () => {
    const hostile = { ...payload, name: 'Sara\r\nBcc: spy@example.test\r\nContent-Type: text/evil' };
    const subject = composeEmail(hostile, TO, NOW).subject;
    expect(subject).not.toMatch(/[\r\n]/);
    expect(subject.startsWith('Website enquiry: Sara')).toBe(true);
  });

  it('caps the subject length', () => {
    const long = { ...payload, name: 'N'.repeat(120) };
    expect(composeEmail(long, TO, NOW).subject.length).toBeLessThanOrEqual(200);
  });

  it('includes the UTC time and the message in the text body', () => {
    const { text } = composeEmail(payload, TO, NOW);
    expect(text).toContain('Name: Sara Khan');
    expect(text).toContain('Email: sara@example.ae');
    expect(text).toContain('Received (UTC): 2026-12-03T10:15:00.000Z');
    expect(text).toContain('We need a quote system.\nCan we talk?');
  });

  it('HTML-escapes every visitor value in the HTML body', () => {
    const hostile = { ...payload, name: '<img src=x onerror=alert(1)>', message: '<script>steal()</script> & more' };
    const { html } = composeEmail(hostile, TO, NOW);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;script&gt;steal()&lt;/script&gt; &amp; more');
  });

  it('turns message line breaks into HTML line breaks', () => {
    expect(composeEmail(payload, TO, NOW).html).toContain('We need a quote system.<br>Can we talk?');
  });
});
