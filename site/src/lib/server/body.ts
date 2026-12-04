import { CONTACT_LIMITS } from '../contact-form.ts';

/**
 * Largest request body accepted, in bytes. It must hold the longest valid message: every text field
 * at its limit, each character at the most bytes a JSON string or a percent-encoded form body can
 * spend on it (nine bytes for a three-byte character in a form), plus room for the field names.
 */
const TEXT_CHARS = CONTACT_LIMITS.nameMax + CONTACT_LIMITS.companyMax + CONTACT_LIMITS.emailMax + CONTACT_LIMITS.messageMax;
export const MAX_BODY_BYTES = TEXT_CHARS * 9 + 1024;

export type CappedBody = { ok: true; bytes: Uint8Array } | { ok: false; error: 'too-large' | 'bad-request' };

/**
 * Reads a body without ever holding more than the cap. A declared length over the cap is refused
 * before reading; a missing or wrong length is caught while reading.
 */
export async function readCapped(request: Request, max = MAX_BODY_BYTES): Promise<CappedBody> {
  const declared = Number(request.headers.get('content-length') ?? Number.NaN);
  if (Number.isFinite(declared) && declared > max) return { ok: false, error: 'too-large' };
  const reader = request.body?.getReader();
  if (reader === undefined) return { ok: true, bytes: new Uint8Array() };
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        return { ok: false, error: 'too-large' };
      }
      chunks.push(value);
    }
  } catch {
    // The client dropped the connection part-way through the body.
    return { ok: false, error: 'bad-request' };
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, at);
    at += chunk.byteLength;
  }
  return { ok: true, bytes };
}
