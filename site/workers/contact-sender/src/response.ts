import type { SenderError } from './types';

const STATUS: Record<SenderError, number> = {
  'method-not-allowed': 405,
  'unsupported-media-type': 415,
  'too-large': 413,
  'invalid-message': 400,
  'rate-limited': 429,
  'not-configured': 503,
  'send-failed': 502,
  'send-timeout': 504,
};

export function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export function failure(error: SenderError): Response {
  return json(STATUS[error], { ok: false, error });
}
