import { isClientScreen, type AppScreen } from './screens';

/** Builds every in-app URL, so paths are never hand-assembled in components. */
export const routes = {
  signIn: () => '/login',
  invite: () => '/invite',
  twoFactor: () => '/two-factor',
  portfolio: () => '/portfolio',
  settings: (tab?: string) => (tab ? `/settings?tab=${encodeURIComponent(tab)}` : '/settings'),
  onboarding: () => '/onboarding',
  onboardingBuild: (clientId: string) => `/onboarding/building?client=${encodeURIComponent(clientId)}`,
  clientScreen: (clientId: string, screen: AppScreen) => `/clients/${clientId}/${screen}`,

  /** Where a screen lives: workspace screens ignore the client. */
  screen(screen: AppScreen, clientId?: string): string {
    if (screen === 'portfolio') return routes.portfolio();
    if (screen === 'settings') return routes.settings();
    if (!clientId || !isClientScreen(screen)) return routes.portfolio();
    return routes.clientScreen(clientId, screen);
  },
};
