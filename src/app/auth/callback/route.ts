import { NextResponse, type NextRequest } from 'next/server';
import { HOME_PATH, SIGN_IN_PATH } from '@/server/auth/RouteAccessPolicy';
import { logger } from '@/server/logging';
import { createServerSupabase } from '@/server/supabase/createServerSupabase';

const log = logger.child('auth.callback');

/** Only same-site relative paths are accepted as a destination after sign-in. */
function safeDestination(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : HOME_PATH;
}

/** Landing point for email links (invites, magic links, password resets) and OAuth sign-in. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const destination = safeDestination(searchParams.get('next'));

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      log.info('Signed in from email or provider link', { destination });
      return NextResponse.redirect(origin + destination);
    }
    log.warn('Sign-in link could not be exchanged', { reason: error.message });
  }
  const failure = new URL(SIGN_IN_PATH, origin);
  failure.searchParams.set('error', 'link_expired');
  return NextResponse.redirect(failure);
}
