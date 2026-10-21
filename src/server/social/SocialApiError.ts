import 'server-only';

/** A network refused a call. `needsReconnect` when the token is expired or revoked. */
export class SocialApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly needsReconnect = false,
  ) {
    super(message);
    this.name = 'SocialApiError';
  }
}

const TIMEOUT_MS = 30_000;

/** Fetch with a timeout and no redirects, to a fixed network API. */
export function apiFetch(fetcher: typeof fetch, url: string, init: RequestInit = {}): Promise<Response> {
  return fetcher(url, { ...init, redirect: 'error', signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS) });
}
