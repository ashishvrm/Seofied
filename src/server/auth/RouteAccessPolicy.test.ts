import { describe, expect, it } from 'vitest';
import { RouteAccessPolicy } from './RouteAccessPolicy';

describe('RouteAccessPolicy', () => {
  it('lets signed-out visitors open sign-in, email links, shared reports and post reviews only', () => {
    for (const path of ['/login', '/auth/callback', '/r/abc', '/review/abc']) expect(RouteAccessPolicy.decide(path, false)).toEqual({ kind: 'allow' });
    for (const path of ['/portfolio', '/settings', '/reviewers', '/r', '/clients/x/social'])
      expect(RouteAccessPolicy.decide(path, false)).toEqual({ kind: 'redirect', to: '/login' });
  });

  it('sends signed-in people from the root to their portfolio', () => {
    expect(RouteAccessPolicy.decide('/', true)).toEqual({ kind: 'redirect', to: '/portfolio' });
    expect(RouteAccessPolicy.decide('/settings', true)).toEqual({ kind: 'allow' });
  });
});
