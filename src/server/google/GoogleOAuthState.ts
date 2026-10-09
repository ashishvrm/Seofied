import 'server-only';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { GOOGLE_PRODUCTS } from '@/domain/integrations/googleProducts';
import { SecretBox } from '@/server/security/SecretBox';

export const GOOGLE_STATE_COOKIE = 'seofied_google_oauth';
const LIFETIME_MS = 10 * 60_000;
const CONTEXT = 'google-oauth-state';

const stateSchema = z.object({
  nonce: z.string(),
  workspaceId: z.uuid(),
  userId: z.uuid(),
  products: z.array(z.enum(GOOGLE_PRODUCTS)).min(1),
  codeVerifier: z.string(),
  /** A path inside the app to return to. */
  returnTo: z.string().startsWith('/'),
  expiresAt: z.number(),
});

export type GoogleOAuthStateValue = z.infer<typeof stateSchema>;

/**
 * The OAuth round trip's server-side memory, kept in an encrypted, http-only cookie: the PKCE
 * verifier, who started it and for which workspace. Google echoes only the random nonce back.
 */
export class GoogleOAuthState {
  static create(value: Omit<GoogleOAuthStateValue, 'nonce' | 'expiresAt'>): { state: GoogleOAuthStateValue; sealed: string } {
    const state = { ...value, nonce: randomBytes(24).toString('base64url'), expiresAt: Date.now() + LIFETIME_MS };
    return { state, sealed: SecretBox.fromConfig().seal(JSON.stringify(state), CONTEXT) };
  }

  /** The state when the cookie is intact, unexpired and matches the nonce Google returned; otherwise null. */
  static read(sealed: string | undefined, nonce: string | null): GoogleOAuthStateValue | null {
    if (!sealed || !nonce) return null;
    try {
      const parsed = stateSchema.safeParse(JSON.parse(SecretBox.fromConfig().open(sealed, CONTEXT)));
      if (!parsed.success || parsed.data.nonce !== nonce || parsed.data.expiresAt < Date.now()) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  static get cookieMaxAgeSeconds(): number {
    return LIFETIME_MS / 1000;
  }
}
