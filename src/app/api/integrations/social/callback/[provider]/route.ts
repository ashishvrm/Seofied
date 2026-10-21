import { ApiError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { SOCIAL_STATE_COOKIE, SocialConnectionService, socialOAuthState, socialRedirect } from '@/server/social/SocialConnectionService';

/** LinkedIn or Meta sends the editor back here; the sealed cookie proves this browser started the sign-in. */
export const GET = new ApiRoute({ name: 'social.callback', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{ provider: string }>(
  async ({ request, params, user, supabase, log }) => {
    const query = request.nextUrl.searchParams;
    const origin = request.nextUrl.origin;
    const state = socialOAuthState.read(request.cookies.get(SOCIAL_STATE_COOKIE)?.value, query.get('state'));
    if (!state || state.userId !== user.id || state.provider !== params.provider) return socialRedirect(origin, '/portfolio', 'expired');
    if (query.get('error')) return socialRedirect(origin, state.returnTo, 'denied');
    const code = query.get('code');
    if (!code) return socialRedirect(origin, state.returnTo, 'failed', 'The network didn’t return an authorization code.');
    try {
      const saved = await new SocialConnectionService(supabase, log).complete(state, code, origin);
      return socialRedirect(origin, state.returnTo, 'connected', String(saved));
    } catch (error) {
      log.error('Finishing the social sign-in failed', error, { clientId: state.clientId, provider: state.provider });
      return socialRedirect(origin, state.returnTo, 'failed', error instanceof ApiError ? error.message : undefined);
    }
  },
);
