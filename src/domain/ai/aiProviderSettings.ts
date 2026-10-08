import { AI_JOBS, BUILT_IN_PROVIDER, type AiJob, type AiProviderKey } from './aiProviders';

/** A provider's saved settings as the browser sees them: never the key, only its last characters. */
export type AiProviderSettings = {
  provider: AiProviderKey;
  enabled: boolean;
  /** Last 4 characters of the saved key; empty when no key is saved. */
  keyHint: string;
  model: string;
};

export type AiJobRoute = { job: AiJob; provider: AiProviderKey };

export function hasSavedKey(settings: AiProviderSettings | undefined): boolean {
  return Boolean(settings?.keyHint);
}

/** Jobs can go to the built-in AI or to a switched-on provider with a saved key. */
export function isRoutable(provider: AiProviderKey, settings: AiProviderSettings | undefined): boolean {
  return provider === BUILT_IN_PROVIDER || (Boolean(settings?.enabled) && hasSavedKey(settings));
}

/** Every job's provider, defaulting to the built-in AI when none is chosen. */
export function completeRouting(routes: readonly AiJobRoute[]): AiJobRoute[] {
  return AI_JOBS.map((job) => routes.find((route) => route.job === job.key) ?? { job: job.key, provider: BUILT_IN_PROVIDER });
}
