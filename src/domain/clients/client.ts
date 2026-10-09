import { pluralize } from '@/lib/format/formatters';

/** 0 = fine, 1 = keep an eye on it, 2 = needs attention, 3 = urgent. */
export type AttentionLevel = 0 | 1 | 2 | 3;

/** A client project as listed on the portfolio and in the client switcher. */
export type ClientSummary = {
  id: string;
  /** The client's readable, stable address segment ("halcyon-health"). */
  slug: string;
  name: string;
  industry: string;
  primaryDomain: string | null;
  markets: string[];
  statusNote: string;
  attentionLevel: AttentionLevel;
  sitesCount: number;
  visibilityScore: number;
  visibilityChange: number;
  pageOneKeywords: number;
  healthScore: number;
  aiShare: number;
};

export type ClientSite = { id: string; domain: string; label: string };

/** What onboarding collects to create a client. Domains are bare hostnames ("halcyonhealth.com"). */
export type NewClientProject = {
  name: string;
  primaryDomain: string;
  industry: string;
  markets: string[];
  /** Other sites the client runs (a blog, a country site). */
  sites: { domain: string; label: string }[];
  competitors: string[];
  topics: string[];
};

/** False for a client still being set up: nothing measured yet, so there's no trend to describe. */
export function hasMeasurements(client: Pick<ClientSummary, 'visibilityScore' | 'pageOneKeywords' | 'healthScore'>): boolean {
  return client.visibilityScore > 0 || client.pageOneKeywords > 0 || client.healthScore > 0;
}

export type AttentionSummary = { label: string; level: 'needs_you' | 'one_thing' | 'all_good' };

/** How the portfolio describes a client's attention level. */
export function summarizeAttention(level: AttentionLevel): AttentionSummary {
  if (level >= 2) return { label: 'Needs you', level: 'needs_you' };
  if (level === 1) return { label: 'One thing', level: 'one_thing' };
  return { label: 'All good', level: 'all_good' };
}

export function needsAttention(client: ClientSummary): boolean {
  return client.attentionLevel >= 2;
}

/** "US, UK" for a client's markets. */
export function describeMarkets(markets: readonly string[]): string {
  return markets.map((market) => MARKET_CODES[market] ?? market).join(', ');
}

/** "3 sites · US, UK" for the client switcher. */
export function describeClientFootprint(client: Pick<ClientSummary, 'sitesCount' | 'markets'>): string {
  const sites = pluralize(client.sitesCount, 'site');
  return client.markets.length ? `${sites} · ${describeMarkets(client.markets)}` : sites;
}

const MARKET_CODES: Record<string, string> = { 'United States': 'US', 'United Kingdom': 'UK', Canada: 'CA', Australia: 'AU' };
