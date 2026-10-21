import 'server-only';
import { randomBytes } from 'node:crypto';
import type { z } from 'zod';
import { SecretBox } from './SecretBox';

type Envelope = { nonce: string; expiresAt: number };

/**
 * An OAuth round trip's server-side memory, sealed into an http-only cookie: who started it and
 * for what. The provider only echoes the random nonce back; a cookie that's been tampered with,
 * expired, or doesn't match the nonce reads as nothing.
 */
export class SealedState<TValue extends Envelope> {
  constructor(
    private readonly schema: z.ZodType<TValue>,
    private readonly context: string,
    private readonly lifetimeMs = 10 * 60_000,
  ) {}

  create(value: Omit<TValue, 'nonce' | 'expiresAt'>): { state: TValue; sealed: string } {
    const state = { ...value, nonce: randomBytes(24).toString('base64url'), expiresAt: Date.now() + this.lifetimeMs } as TValue;
    return { state, sealed: SecretBox.fromConfig().seal(JSON.stringify(state), this.context) };
  }

  read(sealed: string | undefined, nonce: string | null): TValue | null {
    if (!sealed || !nonce) return null;
    try {
      const parsed = this.schema.safeParse(JSON.parse(SecretBox.fromConfig().open(sealed, this.context)));
      if (!parsed.success || parsed.data.nonce !== nonce || parsed.data.expiresAt < Date.now()) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  get cookieMaxAgeSeconds(): number {
    return this.lifetimeMs / 1000;
  }
}
