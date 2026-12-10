/**
 * One log line shape for the contact Pages Function and the sender Worker: a level, an event name
 * and the request id both hops share. Never a name, an address, a message or an IP address.
 */
export type LogLevel = 'info' | 'warn' | 'error';

/** Header that carries the request id from the Function to the sender. */
export const REQUEST_ID_HEADER = 'x-request-id';

const SAFE_ID = /^[A-Za-z0-9._-]{1,64}$/;

/** The id the host gave the request (cf-ray), or "none" when absent or odd. */
export function requestIdOf(request: Request, header = 'cf-ray'): string {
  const value = request.headers.get(header)?.trim() ?? '';
  return SAFE_ID.test(value) ? value : 'none';
}

export function log(
  level: LogLevel,
  event: string,
  requestId: string,
  extra: Record<string, string | number> = {},
): void {
  const line = JSON.stringify({ level, event, requestId, ...extra });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.info(line);
}
