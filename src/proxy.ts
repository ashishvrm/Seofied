import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { PublicConfig } from '@/lib/config/PublicConfig';
import { REQUEST_ID_HEADER } from '@/lib/http/ApiEnvelope';
import { RouteAccessPolicy } from '@/server/auth/RouteAccessPolicy';
import { ContentSecurityPolicy, NONCE_HEADER } from '@/server/security/ContentSecurityPolicy';
import { SECURITY_HEADERS } from '@/server/security/SecurityHeaders';

const CSP_HEADER = 'Content-Security-Policy';

/**
 * Runs before every page request: assigns a request id and CSP nonce, refreshes the Supabase
 * session cookie, sends signed-out visitors to sign-in, and applies security headers.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const requestId = request.headers.get(REQUEST_ID_HEADER) || crypto.randomUUID();
  const nonce = ContentSecurityPolicy.createNonce();
  const csp = ContentSecurityPolicy.build(nonce);

  const forwardedHeaders = new Headers(request.headers);
  forwardedHeaders.set(REQUEST_ID_HEADER, requestId);
  forwardedHeaders.set(NONCE_HEADER, nonce);
  forwardedHeaders.set(CSP_HEADER, csp);

  let response = NextResponse.next({ request: { headers: forwardedHeaders } });
  if (!PublicConfig.isDemoMode) {
    const supabase = createServerClient(PublicConfig.supabaseUrl, PublicConfig.supabasePublicKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: forwardedHeaders } });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    // Refreshes the session cookie when needed; must run before any redirect decision.
    const { data } = await supabase.auth.getUser();
    const decision = RouteAccessPolicy.decide(request.nextUrl.pathname, Boolean(data.user));
    if (decision.kind === 'redirect') response = redirectTo(request, decision.to, response);
  }

  return withSecurityHeaders(response, csp, requestId);
}

function redirectTo(request: NextRequest, pathname: string, sessionResponse: NextResponse): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';
  const redirect = NextResponse.redirect(url);
  // Keep any refreshed session cookies on the redirect.
  sessionResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

function withSecurityHeaders(response: NextResponse, csp: string, requestId: string): NextResponse {
  response.headers.set(CSP_HEADER, csp);
  response.headers.set(REQUEST_ID_HEADER, requestId);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|LocalGridMap.html|api/).*)'],
};
