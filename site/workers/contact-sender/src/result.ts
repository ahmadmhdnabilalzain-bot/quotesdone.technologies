import type { Result, SenderError } from './types';

type Failure = { ok: false; error: SenderError };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });

export const fail = (error: SenderError): Failure => ({ ok: false, error });
