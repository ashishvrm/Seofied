import { describe, expect, it } from 'vitest';
import { RateLimiter } from './RateLimiter';

describe('RateLimiter', () => {
  const policy = { limit: 2, windowMs: 10_000 };

  it('allows up to the limit per window, then says how long to wait', () => {
    const limiter = new RateLimiter();
    expect(limiter.consume('a', policy, 0)).toBe(0);
    expect(limiter.consume('a', policy, 1_000)).toBe(0);
    expect(limiter.consume('a', policy, 2_000)).toBe(8);
  });

  it('starts a new window once the old one has passed', () => {
    const limiter = new RateLimiter();
    limiter.consume('a', policy, 0);
    limiter.consume('a', policy, 0);
    expect(limiter.consume('a', policy, 10_000)).toBe(0);
  });

  it('counts callers separately', () => {
    const limiter = new RateLimiter();
    limiter.consume('a', policy, 0);
    limiter.consume('a', policy, 0);
    expect(limiter.consume('b', policy, 0)).toBe(0);
  });
});
