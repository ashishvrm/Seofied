/** A competitor domain the team watches for a client (client_competitors). */
export type WatchedCompetitor = { id: string; domain: string; keywordOverlapPercent: number | null };

const DOMAIN_PATTERN = /^[a-z0-9.-]+\.[a-z]{2,}$/;

/** "https://www.Carewell.com/about" → "carewell.com"; null when it isn't a domain. */
export function normalizeDomain(input: string): string | null {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .split(/[/?#]/)[0];
  return DOMAIN_PATTERN.test(host) ? host : null;
}
