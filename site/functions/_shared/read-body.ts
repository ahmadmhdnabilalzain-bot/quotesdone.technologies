import { readCapped } from '../../src/lib/server/body.ts';

/** JSON from the page's script, or a plain form post when scripts are off. */
const JSON_TYPE = 'application/json';
const FORM_TYPE = 'application/x-www-form-urlencoded';

export type BodyResult =
  | { ok: true; raw: Record<string, unknown>; form: boolean }
  | { ok: false; status: number; error: string; form: boolean };

/** True when the request is the browser's own form post, not the script's. */
export function isFormPost(request: Request): boolean {
  return mediaType(request.headers.get('content-type') ?? '') === FORM_TYPE;
}

/** Reads a JSON or form-encoded body within the size cap. */
export async function readBody(request: Request): Promise<BodyResult> {
  const type = mediaType(request.headers.get('content-type') ?? '');
  const form = type === FORM_TYPE;
  if (type !== JSON_TYPE && !form) return { ok: false, status: 415, error: 'unsupported-media-type', form };
  const body = await readCapped(request);
  if (!body.ok) {
    const status = body.error === 'too-large' ? 413 : 400;
    return { ok: false, status, error: body.error, form };
  }
  const text = new TextDecoder().decode(body.bytes);
  if (form) return { ok: true, raw: Object.fromEntries(new URLSearchParams(text)), form };
  try {
    return { ok: true, raw: asRecord(JSON.parse(text) as unknown), form };
  } catch {
    return { ok: false, status: 400, error: 'bad-request', form };
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function mediaType(contentType: string): string {
  const [type = ''] = contentType.split(';');
  return type.trim().toLowerCase();
}
