import { describe, expect, it } from 'vitest';
import { escapeHtml, multiLine, oneLine } from '../../../workers/contact-sender/src/text';

describe('oneLine', () => {
  it('removes carriage returns and line feeds so a value cannot start a header', () => {
    const value = 'Sara\r\nBcc: someone@example.test';
    expect(oneLine(value, 200)).toBe('SaraBcc: someone@example.test');
    expect(oneLine(value, 200)).not.toMatch(/[\r\n]/);
  });

  it('removes other control characters and bidi overrides', () => {
    expect(oneLine('A\u0000B\u0007C‮DEF G', 200)).toBe('ABCDEFG');
  });

  it('caps the length by code point, not by splitting a character', () => {
    expect(oneLine('\u{1F600}'.repeat(5), 3)).toBe('\u{1F600}'.repeat(3));
  });
});

describe('multiLine', () => {
  it('keeps line breaks and removes other control characters', () => {
    expect(multiLine('one\r\ntwo\u0000\nthree', 200)).toBe('one\r\ntwo\nthree');
  });
});

describe('escapeHtml', () => {
  it('escapes every character that can open markup or an attribute', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});
