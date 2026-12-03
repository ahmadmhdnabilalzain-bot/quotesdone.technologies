/** What `within` answers when the work had not finished in time. */
export const LATE = Symbol('late');

/**
 * Waits for `work`, but no longer than `ms`. The work itself is not stopped: a caller that can
 * cancel it does so when it sees LATE. A timer is used, not an abort signal, because the wait must
 * end even when the other side ignores the signal.
 */
export async function within<T>(work: Promise<T>, ms: number): Promise<T | typeof LATE> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<typeof LATE>((resolve) => {
    timer = setTimeout(() => resolve(LATE), ms);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
