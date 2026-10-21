import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SOCIAL_PROVIDERS, type SocialNetwork, type SocialProvider } from '@/domain/social/socialNetworks';
import { ServerConfig } from '@/server/config/ServerConfig';
import { ConflictError, NotConfiguredError, UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import { SealedState } from '@/server/security/SealedState';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { LinkedInClient } from './LinkedInClient';
import { MetaClient } from './MetaClient';
import { sealSocialToken } from './socialTokens';

export const SOCIAL_STATE_COOKIE = 'seofied_social_oauth';
const CALLBACK_PATH = '/api/integrations/social/callback';

const stateSchema = z.object({
  nonce: z.string(),
  provider: z.enum(SOCIAL_PROVIDERS),
  clientId: z.uuid(),
  userId: z.uuid(),
  returnTo: z.string().startsWith('/'),
  expiresAt: z.number(),
});
export type SocialOAuthStateValue = z.infer<typeof stateSchema>;
export const socialOAuthState = new SealedState(stateSchema, 'social-oauth-state');

type AccountToSave = { network: SocialNetwork; external_id: string; name: string; picture_url: string; sealed_token: string; token_expires_at: string | null };

/**
 * Connects a client's social accounts: sends the editor to LinkedIn or Meta, and on the way back
 * stores every page (and Instagram account) they can publish to, each with its own sealed token.
 */
export class SocialConnectionService {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly log: Logger,
  ) {}

  static isConfigured(provider: SocialProvider): boolean {
    return provider === 'linkedin' ? ServerConfig.linkedIn !== null : ServerConfig.meta !== null;
  }

  begin(request: { provider: SocialProvider; clientId: string; userId: string; origin: string; returnTo: string }): { url: string; sealedState: string } {
    const { state, sealed } = socialOAuthState.create({
      provider: request.provider,
      clientId: request.clientId,
      userId: request.userId,
      returnTo: request.returnTo,
    });
    const redirectUri = `${request.origin}${CALLBACK_PATH}/${request.provider}`;
    const url = request.provider === 'linkedin' ? this.linkedIn().authorizeUrl(state.nonce, redirectUri) : this.meta().authorizeUrl(state.nonce, redirectUri);
    return { url, sealedState: sealed };
  }

  async complete(state: SocialOAuthStateValue, code: string, origin: string): Promise<number> {
    const redirectUri = `${origin}${CALLBACK_PATH}/${state.provider}`;
    const accounts =
      state.provider === 'linkedin'
        ? await this.linkedInAccounts(state.clientId, code, redirectUri)
        : await this.metaAccounts(state.clientId, code, redirectUri);
    if (!accounts.length)
      throw new ConflictError(
        state.provider === 'linkedin'
          ? 'No LinkedIn pages found. You need to be an admin of the company page.'
          : 'No Facebook Pages found. Choose at least one Page when Facebook asks which to share.',
      );
    const { data, error } = await this.supabase.rpc('save_social_accounts', { p_client_id: state.clientId, p_accounts: accounts });
    if (error) throw new UpstreamError('We couldn’t save the accounts.', error);
    this.log.info('Social accounts connected', { clientId: state.clientId, provider: state.provider, accounts: data });
    return data ?? accounts.length;
  }

  private async linkedInAccounts(clientId: string, code: string, redirectUri: string): Promise<AccountToSave[]> {
    const client = this.linkedIn();
    const token = await client.exchangeCode(code, redirectUri);
    const organizations = await client.organizations(token.accessToken);
    return organizations.map((organization) => ({
      network: 'linkedin',
      external_id: organization.urn,
      name: organization.name,
      picture_url: organization.pictureUrl,
      sealed_token: sealSocialToken(token.accessToken, clientId, 'linkedin', organization.urn),
      token_expires_at: token.expiresAt.toISOString(),
    }));
  }

  private async metaAccounts(clientId: string, code: string, redirectUri: string): Promise<AccountToSave[]> {
    const client = this.meta();
    const { userToken } = await client.exchangeCode(code, redirectUri);
    const pages = await client.pages(userToken);
    return pages.flatMap((page) => {
      const accounts: AccountToSave[] = [
        {
          network: 'facebook',
          external_id: page.pageId,
          name: page.name,
          picture_url: httpsOrEmpty(page.pictureUrl),
          sealed_token: sealSocialToken(page.pageToken, clientId, 'facebook', page.pageId),
          token_expires_at: null,
        },
      ];
      if (page.instagram)
        accounts.push({
          network: 'instagram',
          external_id: page.instagram.id,
          name: `@${page.instagram.username}`,
          picture_url: httpsOrEmpty(page.instagram.pictureUrl),
          sealed_token: sealSocialToken(page.pageToken, clientId, 'instagram', page.instagram.id),
          token_expires_at: null,
        });
      return accounts;
    });
  }

  private linkedIn(): LinkedInClient {
    const settings = ServerConfig.linkedIn;
    if (!settings) throw new NotConfiguredError('LinkedIn isn’t set up on this server.');
    return new LinkedInClient(settings);
  }

  private meta(): MetaClient {
    const settings = ServerConfig.meta;
    if (!settings) throw new NotConfiguredError('Facebook and Instagram aren’t set up on this server.');
    return new MetaClient(settings);
  }
}

function httpsOrEmpty(url: string): string {
  return url.startsWith('https://') && url.length <= 1000 ? url : '';
}

export type SocialOutcome = 'connected' | 'not_configured' | 'denied' | 'failed' | 'expired';

/** Back into the app with the outcome (?social=connected), clearing the state cookie. */
export function socialRedirect(origin: string, returnTo: string, outcome: SocialOutcome, detail?: string): NextResponse {
  const url = new URL(returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/portfolio', origin);
  url.searchParams.set('social', outcome);
  if (detail) url.searchParams.set('socialDetail', detail.slice(0, 200));
  const response = NextResponse.redirect(url);
  response.cookies.delete({ name: SOCIAL_STATE_COOKIE, path: CALLBACK_PATH });
  return response;
}

/** Off to the network, keeping the sealed state in an http-only cookie scoped to the callback. */
export function redirectToNetwork(url: string, sealedState: string): NextResponse {
  const response = NextResponse.redirect(url);
  response.cookies.set({
    name: SOCIAL_STATE_COOKIE,
    value: sealedState,
    httpOnly: true,
    secure: ServerConfig.isProduction,
    sameSite: 'lax',
    path: CALLBACK_PATH,
    maxAge: socialOAuthState.cookieMaxAgeSeconds,
  });
  return response;
}
