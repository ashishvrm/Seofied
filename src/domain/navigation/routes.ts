import type { ClientSummary } from '../clients/client';
import { isClientScreen, type AppScreen } from './screens';

/** Client links are built from the client's slug; taking the client (not a string) keeps ids out of URLs. */
export type ClientLinkTarget = Pick<ClientSummary, 'slug'>;

/** Builds every in-app URL, so paths are never hand-assembled in components. */
export const routes = {
  signIn: () => '/login',
  invite: () => '/invite',
  twoFactor: () => '/two-factor',
  portfolio: () => '/portfolio',
  settings: (tab?: string) => (tab ? `/settings?tab=${encodeURIComponent(tab)}` : '/settings'),
  onboarding: () => '/onboarding',
  onboardingBuild: (client: ClientLinkTarget) => `/onboarding/building?client=${encodeURIComponent(client.slug)}`,
  /** A client screen, optionally with a query that opens one item (`{ tab: 'issues', check: 'missing_title' }`). */
  clientScreen: (client: ClientLinkTarget, screen: AppScreen, query?: Record<string, string>) =>
    `/clients/${encodeURIComponent(client.slug)}/${screen}${query && Object.keys(query).length ? `?${new URLSearchParams(query).toString()}` : ''}`,

  /** Where a screen lives: workspace screens ignore the client. */
  screen(screen: AppScreen, client?: ClientLinkTarget | null): string {
    if (screen === 'portfolio') return routes.portfolio();
    if (screen === 'settings') return routes.settings();
    if (!client || !isClientScreen(screen)) return routes.portfolio();
    return routes.clientScreen(client, screen);
  },
};
