/**
 * Characters that must never reach a header or be shown as one line: control characters (Cc),
 * format marks such as bidi overrides, isolates and zero-width marks (Cf), and line and paragraph
 * separators (Zl, Zp).
 */
const UNSAFE_ALL = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

/** As UNSAFE_ALL, but keeping tab, carriage return and line feed for the message body. */
const UNSAFE_BODY = /(?![\t\n\r])[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Cuts a string to at most `max` characters, never inside a character. */
function cap(value: string, max: number): string {
  return [...value].slice(0, max).join('');
}

/** One line, safe for a subject header: no breaks, no controls. */
export function oneLine(value: string, max: number): string {
  return cap(value.replace(UNSAFE_ALL, '').trim(), max);
}

/** Plain-text body: line breaks kept, other controls removed. */
export function multiLine(value: string, max: number): string {
  return cap(value.replace(UNSAFE_BODY, ''), max);
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}
