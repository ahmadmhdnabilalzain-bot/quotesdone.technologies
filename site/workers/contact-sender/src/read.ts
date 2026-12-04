import { readCapped } from '../../../src/lib/server/body.ts';
import { fail, ok } from './result';
import type { Result } from './types';

/** Reads the JSON body the Pages Function sends, within the size cap. */
export async function readJson(request: Request): Promise<Result<unknown>> {
  const type = mediaType(request.headers.get('content-type'));
  if (type !== 'application/json') return fail('unsupported-media-type');
  const body = await readCapped(request);
  if (!body.ok) return fail(body.error === 'too-large' ? 'too-large' : 'invalid-message');
  try {
    return ok(JSON.parse(new TextDecoder().decode(body.bytes)) as unknown);
  } catch {
    return fail('invalid-message');
  }
}

function mediaType(header: string | null): string {
  const [type = ''] = (header ?? '').split(';');
  return type.trim().toLowerCase();
}
