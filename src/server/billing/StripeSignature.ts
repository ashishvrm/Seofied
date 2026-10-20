import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/** Stripe's default: events signed more than five minutes ago are refused (replay protection). */
const TOLERANCE_SECONDS = 300;

export class InvalidSignatureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidSignatureError';
  }
}

/**
 * Verifies a `Stripe-Signature` header (`t=…,v1=…[,v1=…]`): an HMAC-SHA256 of `${t}.${body}` with
 * the endpoint's signing secret, compared in constant time, within the replay tolerance.
 */
export function verifyStripeSignature(rawBody: string, header: string | null, secret: string, now = Date.now()): void {
  if (!header) throw new InvalidSignatureError('Missing Stripe-Signature header.');
  const parts = header.split(',').map((part) => part.trim().split('='));
  const timestamp = Number(parts.find(([key]) => key === 't')?.[1]);
  const signatures = parts.filter(([key, value]) => key === 'v1' && value).map(([, value]) => value);
  if (!Number.isFinite(timestamp) || !signatures.length) throw new InvalidSignatureError('Malformed Stripe-Signature header.');
  if (Math.abs(now / 1000 - timestamp) > TOLERANCE_SECONDS) throw new InvalidSignatureError('The signature is too old.');
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest();
  const matches = signatures.some((signature) => {
    const given = Buffer.from(signature, 'hex');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  if (!matches) throw new InvalidSignatureError('The signature doesn’t match.');
}
