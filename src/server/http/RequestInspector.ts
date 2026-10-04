import 'server-only';
import type { NextRequest } from 'next/server';

/** Reads caller facts from a request: address and whether it came from this app's own pages. */
export class RequestInspector {
  constructor(private readonly request: NextRequest) {}

  get clientAddress(): string {
    const forwarded = this.request.headers.get('x-forwarded-for');
    if (forwarded) return forwarded.split(',')[0].trim();
    return this.request.headers.get('x-real-ip') || 'unknown';
  }

  /**
   * Cross-site request forgery guard for state-changing calls: browsers always send Origin on
   * cross-origin POSTs, so a present Origin must match the host the request was sent to.
   */
  get isSameOrigin(): boolean {
    const origin = this.request.headers.get('origin');
    if (!origin) return this.request.headers.get('sec-fetch-site') !== 'cross-site';
    const host = this.request.headers.get('x-forwarded-host') || this.request.headers.get('host');
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  get isJson(): boolean {
    return (this.request.headers.get('content-type') || '').toLowerCase().includes('application/json');
  }
}
