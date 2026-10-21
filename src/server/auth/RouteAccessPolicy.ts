/** Pages a signed-out visitor may open (sign-in, email links, shared reports, social post reviews). Everything else requires a session. */
const PUBLIC_PATH_PREFIXES = ['/login', '/auth/', '/r/', '/review/'];

export const SIGN_IN_PATH = '/login';
export const HOME_PATH = '/portfolio';

export type RouteDecision = { kind: 'allow' } | { kind: 'redirect'; to: string };

/** Decides where a request may go given whether the visitor is signed in. */
export class RouteAccessPolicy {
  static decide(pathname: string, isSignedIn: boolean): RouteDecision {
    if (!isSignedIn && !RouteAccessPolicy.isPublic(pathname)) return { kind: 'redirect', to: SIGN_IN_PATH };
    if (isSignedIn && pathname === '/') return { kind: 'redirect', to: HOME_PATH };
    return { kind: 'allow' };
  }

  static isPublic(pathname: string): boolean {
    return PUBLIC_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : prefix + '/'));
  }
}
