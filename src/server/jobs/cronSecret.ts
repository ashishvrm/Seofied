import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { ServerConfig } from '@/server/config/ServerConfig';

/**
 * The configured cron secret when the request presents it as a bearer token (compared in constant
 * time), otherwise null. The database checks the same secret again against its stored hash.
 */
export function verifiedCronSecret(authorization: string | null): string | null {
  const secret = ServerConfig.cronSecret;
  const presented = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!secret || !presented) return null;
  const expected = Buffer.from(secret);
  const actual = Buffer.from(presented);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? secret : null;
}
