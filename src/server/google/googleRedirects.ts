import 'server-only';
import { NextResponse } from 'next/server';
import { ServerConfig } from '@/server/config/ServerConfig';
import { GOOGLE_STATE_COOKIE, GoogleOAuthState } from './GoogleOAuthState';

export type GoogleOutcome = 'connected' | 'not_configured' | 'denied' | 'failed' | 'expired';

const DEFAULT_RETURN = '/settings?tab=integrations';

/** Only paths inside the app (never another site) can be returned to. */
export function safeReturnPath(candidate: string | null): string {
  return candidate && candidate.startsWith('/') && !candidate.startsWith('//') && !candidate.includes('\\') ? candidate : DEFAULT_RETURN;
}

/** Back into the app with the outcome in the query (?google=connected), clearing the state cookie. */
export function redirectWithOutcome(origin: string, returnTo: string, outcome: GoogleOutcome, detail?: string): NextResponse {
  const url = new URL(safeReturnPath(returnTo), origin);
  url.searchParams.set('google', outcome);
  if (detail) url.searchParams.set('googleDetail', detail.slice(0, 200));
  const response = NextResponse.redirect(url);
  response.cookies.delete({ name: GOOGLE_STATE_COOKIE, path: '/api/integrations/google' });
  return response;
}

/** Off to Google, keeping the sealed state in an http-only cookie scoped to the callback. */
export function redirectToGoogle(url: string, sealedState: string): NextResponse {
  const response = NextResponse.redirect(url);
  response.cookies.set({
    name: GOOGLE_STATE_COOKIE,
    value: sealedState,
    httpOnly: true,
    secure: ServerConfig.isProduction,
    sameSite: 'lax',
    path: '/api/integrations/google',
    maxAge: GoogleOAuthState.cookieMaxAgeSeconds,
  });
  return response;
}
