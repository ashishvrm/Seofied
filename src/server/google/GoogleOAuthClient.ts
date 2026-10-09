import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { NotConfiguredError, UpstreamError } from '@/server/http/ApiError';
import { ServerConfig } from '@/server/config/ServerConfig';

const AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const REVOKE_URL = 'https://oauth2.googleapis.com/revoke';
const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';
const IDENTITY_SCOPES = ['openid', 'email'];
const TIMEOUT_MS = 20_000;

const tokenSchema = z.object({
  access_token: z.string(),
  expires_in: z.number().optional(),
  refresh_token: z.string().optional(),
  scope: z.string().default(''),
});

/** Raised when Google no longer accepts a stored refresh token (revoked access, password change…). */
export class GoogleAccessRevokedError extends Error {}

/** PKCE: a random verifier kept server-side and its SHA-256 challenge sent to Google. */
export function createPkcePair(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url') };
}

/** Google's OAuth 2.0 web-server flow with PKCE, for read-only access to a workspace's Google data. */
export class GoogleOAuthClient {
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor() {
    const client = ServerConfig.googleOAuthClient;
    if (!client) throw new NotConfiguredError('Google sign-in isn’t set up on this server yet (GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET).');
    this.clientId = client.clientId;
    this.clientSecret = client.clientSecret;
  }

  static get isConfigured(): boolean {
    return ServerConfig.googleOAuthClient !== null;
  }

  authorizationUrl({
    scopes,
    state,
    codeChallenge,
    redirectUri,
  }: {
    scopes: readonly string[];
    state: string;
    codeChallenge: string;
    redirectUri: string;
  }): string {
    const query = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: [...IDENTITY_SCOPES, ...scopes].join(' '),
      access_type: 'offline',
      // Always ask, so Google returns a refresh token even when the account approved Seofied before.
      prompt: 'consent',
      include_granted_scopes: 'true',
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });
    return `${AUTHORIZE_URL}?${query.toString()}`;
  }

  /** Swaps the authorization code for tokens and finds which Google account granted them. */
  async exchangeCode(code: string, codeVerifier: string, redirectUri: string): Promise<{ refreshToken: string; scopes: string[]; email: string }> {
    const tokens = await this.tokenRequest({ grant_type: 'authorization_code', code, code_verifier: codeVerifier, redirect_uri: redirectUri });
    if (!tokens.refresh_token)
      throw new UpstreamError('Google didn’t return offline access. Remove Seofied from your Google account’s third-party access and connect again.');
    return { refreshToken: tokens.refresh_token, scopes: tokens.scope.split(' ').filter(Boolean), email: await this.accountEmail(tokens.access_token) };
  }

  /** A short-lived access token for API calls. */
  async accessToken(refreshToken: string): Promise<string> {
    try {
      return (await this.tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken })).access_token;
    } catch (error) {
      if (error instanceof GoogleAccessRevokedError) throw error;
      throw new UpstreamError('Google didn’t respond. Please try again in a moment.', error);
    }
  }

  /** Best effort: tells Google to forget the grant when a workspace disconnects. */
  async revoke(refreshToken: string): Promise<void> {
    await fetch(REVOKE_URL, { method: 'POST', body: new URLSearchParams({ token: refreshToken }), signal: AbortSignal.timeout(TIMEOUT_MS) });
  }

  private async accountEmail(accessToken: string): Promise<string> {
    const response = await fetch(USERINFO_URL, { headers: { authorization: `Bearer ${accessToken}` }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const parsed = z.object({ email: z.string().email() }).safeParse(await response.json().catch(() => null));
    if (!response.ok || !parsed.success) throw new UpstreamError('Google didn’t share the account’s email address.');
    return parsed.data.email;
  }

  private async tokenRequest(fields: Record<string, string>): Promise<z.infer<typeof tokenSchema>> {
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: this.clientId, client_secret: this.clientSecret, ...fields }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const reason = z.object({ error: z.string() }).safeParse(body);
      if (reason.success && reason.data.error === 'invalid_grant')
        throw new GoogleAccessRevokedError('Google access was revoked or expired. Reconnect Google in Settings → Integrations.');
      throw new UpstreamError(`Google rejected the request (${reason.success ? reason.data.error : response.status}).`);
    }
    const parsed = tokenSchema.safeParse(body);
    if (!parsed.success) throw new UpstreamError('Google returned an unexpected token response.', parsed.error);
    return parsed.data;
  }
}
