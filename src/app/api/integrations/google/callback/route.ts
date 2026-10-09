import { GoogleConnectionService } from '@/server/google/GoogleConnectionService';
import { GOOGLE_STATE_COOKIE, GoogleOAuthState } from '@/server/google/GoogleOAuthState';
import { redirectWithOutcome } from '@/server/google/googleRedirects';
import { ApiError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';

/** Google sends the admin back here; the sealed cookie proves this browser started the sign-in. */
export const GET = new ApiRoute({ name: 'google.callback', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle(
  async ({ request, user, supabase, log }) => {
    const params = request.nextUrl.searchParams;
    const origin = request.nextUrl.origin;
    const state = GoogleOAuthState.read(request.cookies.get(GOOGLE_STATE_COOKIE)?.value, params.get('state'));
    if (!state || state.userId !== user.id) return redirectWithOutcome(origin, '/settings?tab=integrations', 'expired');
    if (params.get('error')) return redirectWithOutcome(origin, state.returnTo, 'denied');
    const code = params.get('code');
    if (!code) return redirectWithOutcome(origin, state.returnTo, 'failed', 'Google didn’t return an authorization code.');
    try {
      const connected = await new GoogleConnectionService(supabase).complete(state, code, origin);
      return redirectWithOutcome(origin, state.returnTo, 'connected', connected.email);
    } catch (error) {
      log.error('Finishing the Google sign-in failed', error, { workspaceId: state.workspaceId });
      return redirectWithOutcome(origin, state.returnTo, 'failed', error instanceof ApiError ? error.message : undefined);
    }
  },
);
