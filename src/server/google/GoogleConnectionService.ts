import 'server-only';
import { z } from 'zod';
import {
  GOOGLE_PRODUCT_DEFINITIONS,
  GOOGLE_PRODUCTS,
  type GoogleProduct,
  type GooglePropertyOption,
  type SyncedGoogleProduct,
} from '@/domain/integrations/googleProducts';
import { logger, type Logger } from '@/server/logging';
import { NotFoundError, UpstreamError } from '@/server/http/ApiError';
import { SecretBox } from '@/server/security/SecretBox';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { GoogleAnalyticsClient, SearchConsoleClient } from './GoogleApiClients';
import { createPkcePair, GoogleOAuthClient } from './GoogleOAuthClient';
import { GoogleOAuthState, type GoogleOAuthStateValue } from './GoogleOAuthState';

export const GOOGLE_CALLBACK_PATH = '/api/integrations/google/callback';

/** Binds a sealed refresh token to its workspace and Google account (see SecretBox). */
export function googleTokenContext(workspaceId: string, email: string): string {
  return `google-connection:${workspaceId}:${email.toLowerCase()}`;
}

/** Opens a sealed refresh token; throws if it was moved, tampered with or sealed with another key. */
export function openGoogleToken(sealed: string, workspaceId: string, email: string): string {
  return SecretBox.fromConfig().open(sealed, googleTokenContext(workspaceId, email));
}

const credentialsSchema = z.object({ workspace_id: z.uuid(), google_email: z.string(), encrypted_refresh_token: z.string() });

/** Connecting and disconnecting a workspace's Google account, and listing what it can see. Runs as the signed-in person. */
export class GoogleConnectionService {
  private readonly log: Logger = logger.child('google.connections');

  constructor(private readonly supabase: ServerSupabase) {}

  /** Where to send the admin to approve access, and the sealed state to keep in a cookie meanwhile. */
  begin(request: { workspaceId: string; userId: string; products: GoogleProduct[]; origin: string; returnTo: string }): { url: string; sealedState: string } {
    const oauth = new GoogleOAuthClient();
    const { verifier, challenge } = createPkcePair();
    const { state, sealed } = GoogleOAuthState.create({
      workspaceId: request.workspaceId,
      userId: request.userId,
      products: request.products,
      codeVerifier: verifier,
      returnTo: request.returnTo,
    });
    const url = oauth.authorizationUrl({
      scopes: request.products.map((product) => GOOGLE_PRODUCT_DEFINITIONS[product].scope),
      state: state.nonce,
      codeChallenge: challenge,
      redirectUri: request.origin + GOOGLE_CALLBACK_PATH,
    });
    return { url, sealedState: sealed };
  }

  /** Finishes the round trip: stores the sealed refresh token and lights up the products granted. */
  async complete(state: GoogleOAuthStateValue, code: string, origin: string): Promise<{ email: string; products: GoogleProduct[] }> {
    const grant = await new GoogleOAuthClient().exchangeCode(code, state.codeVerifier, origin + GOOGLE_CALLBACK_PATH);
    const sealed = SecretBox.fromConfig().seal(grant.refreshToken, googleTokenContext(state.workspaceId, grant.email));
    const { error } = await this.supabase.rpc('save_google_connection', {
      p_workspace_id: state.workspaceId,
      p_email: grant.email,
      p_scopes: grant.scopes,
      p_encrypted_token: sealed,
    });
    if (error) throw new UpstreamError('We couldn’t save the Google connection.', error);
    const granted = GOOGLE_PRODUCTS.filter((product) => grant.scopes.includes(GOOGLE_PRODUCT_DEFINITIONS[product].scope));
    this.log.info('Google connected', { workspaceId: state.workspaceId, products: granted });
    return { email: grant.email, products: granted };
  }

  /** Revokes the grant at Google (best effort) and removes the connection; clients linked through it stop syncing. */
  async disconnect(connectionId: string): Promise<void> {
    const credentials = await this.credentials(connectionId);
    try {
      await new GoogleOAuthClient().revoke(openGoogleToken(credentials.encrypted_refresh_token, credentials.workspace_id, credentials.google_email));
    } catch (error) {
      this.log.warn('Revoking at Google failed; removing the connection anyway', { connectionId, reason: error instanceof Error ? error.message : 'unknown' });
    }
    const { error } = await this.supabase.from('google_connections').delete().eq('id', connectionId);
    if (error) throw new UpstreamError('We couldn’t remove the Google connection.', error);
  }

  /** GA4 properties or Search Console sites every Google account in the workspace can see. */
  async propertyOptions(workspaceId: string, product: SyncedGoogleProduct): Promise<GooglePropertyOption[]> {
    const scope = GOOGLE_PRODUCT_DEFINITIONS[product].scope;
    const { data: connections, error } = await this.supabase.from('google_connections').select('id, scopes, status').eq('workspace_id', workspaceId);
    if (error) throw new UpstreamError('We couldn’t load the Google connections.', error);
    const usable = (connections ?? []).filter((connection) => connection.status === 'active' && connection.scopes.includes(scope));
    const options = await Promise.all(
      usable.map(async (connection) => {
        const credentials = await this.credentials(connection.id);
        const accessToken = await new GoogleOAuthClient().accessToken(
          openGoogleToken(credentials.encrypted_refresh_token, credentials.workspace_id, credentials.google_email),
        );
        return product === 'ga4' ? new GoogleAnalyticsClient(accessToken).properties(connection.id) : new SearchConsoleClient(accessToken).sites(connection.id);
      }),
    );
    return options.flat();
  }

  private async credentials(connectionId: string): Promise<z.infer<typeof credentialsSchema>> {
    const { data, error } = await this.supabase.rpc('google_connection_credentials', { p_connection_id: connectionId });
    const parsed = credentialsSchema.safeParse(data?.[0]);
    if (error || !parsed.success) throw new NotFoundError('That Google connection doesn’t exist.');
    return parsed.data;
  }
}
