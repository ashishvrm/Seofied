import 'server-only';
import { z } from 'zod';
import { GOOGLE_PRODUCTS } from '@/domain/integrations/googleProducts';
import { SealedState } from '@/server/security/SealedState';

export const GOOGLE_STATE_COOKIE = 'seofied_google_oauth';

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

const sealedState = new SealedState(stateSchema, 'google-oauth-state');

/**
 * The Google OAuth round trip's server-side memory, kept in an encrypted, http-only cookie: the
 * PKCE verifier, who started it and for which workspace. Google echoes only the random nonce back.
 */
export class GoogleOAuthState {
  static create(value: Omit<GoogleOAuthStateValue, 'nonce' | 'expiresAt'>): { state: GoogleOAuthStateValue; sealed: string } {
    return sealedState.create(value);
  }

  /** The state when the cookie is intact, unexpired and matches the nonce Google returned; otherwise null. */
  static read(sealed: string | undefined, nonce: string | null): GoogleOAuthStateValue | null {
    return sealedState.read(sealed, nonce);
  }

  static get cookieMaxAgeSeconds(): number {
    return sealedState.cookieMaxAgeSeconds;
  }
}
