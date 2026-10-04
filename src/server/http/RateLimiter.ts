import 'server-only';

export type RateLimitPolicy = { limit: number; windowMs: number };

type Window = { startedAt: number; count: number };

const SWEEP_INTERVAL_MS = 60_000;

/**
 * Fixed-window, in-memory rate limiter keyed by caller. Suitable for a single server instance;
 * behind several instances, swap this class for a shared store (e.g. Redis) with the same API.
 */
export class RateLimiter {
  private readonly windows = new Map<string, Window>();
  private lastSweep = Date.now();

  /** Returns 0 when the call is allowed, otherwise how many seconds to wait. */
  consume(key: string, policy: RateLimitPolicy, now = Date.now()): number {
    this.sweepExpired(now, policy.windowMs);
    const window = this.windows.get(key);
    if (!window || now - window.startedAt >= policy.windowMs) {
      this.windows.set(key, { startedAt: now, count: 1 });
      return 0;
    }
    if (window.count < policy.limit) {
      window.count += 1;
      return 0;
    }
    return Math.ceil((window.startedAt + policy.windowMs - now) / 1000);
  }

  private sweepExpired(now: number, windowMs: number): void {
    if (now - this.lastSweep < SWEEP_INTERVAL_MS) return;
    this.lastSweep = now;
    for (const [key, window] of this.windows) {
      if (now - window.startedAt >= windowMs) this.windows.delete(key);
    }
  }
}

const globalForRateLimiter = globalThis as typeof globalThis & { seofiedRateLimiter?: RateLimiter };

export const rateLimiter: RateLimiter = (globalForRateLimiter.seofiedRateLimiter ??= new RateLimiter());
