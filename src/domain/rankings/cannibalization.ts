import type { QueryPageRow } from '../datasets/analyticsDatasets';
import { pathOfUrl } from '../pages/pageKeywords';

/** A page must earn this share of a query's impressions to count as competing for it. */
const MIN_IMPRESSION_SHARE = 0.1;
/** Below this many impressions a query is too small to act on. */
const MIN_QUERY_IMPRESSIONS = 50;
/** Pages ranking deeper than this are not really in contention. */
const MAX_CONTENDING_POSITION = 30;
/** When the leading page takes less than this share of clicks, the split is costing traffic. */
const HEALTHY_CLICK_SHARE = 0.8;

export type CannibalizationSeverity = 'high' | 'medium' | 'low';

export type CompetingPage = {
  url: string;
  /** The path, as Pages keys pages. */
  path: string;
  /** What to call it: the path, with the host when it sits on another host than the main page. */
  label: string;
  clicks: number;
  impressions: number;
  position: number;
  /** Share of the query's clicks (0–100). */
  clickShare: number;
  /** The page with the most clicks; the one to keep. */
  isPrimary: boolean;
};

export type CannibalizedQuery = {
  query: string;
  clicks: number;
  impressions: number;
  pages: CompetingPage[];
  severity: CannibalizationSeverity;
  /** What to do, in a sentence. */
  advice: string;
};

export const CANNIBALIZATION_SEVERITY_LABELS: Record<CannibalizationSeverity, string> = {
  high: 'Splitting clicks',
  medium: 'Competing',
  low: 'Watch',
};

/**
 * Finds queries where two or more of the client's pages compete in Google: each takes a real share
 * of impressions and ranks within reach. Severity rises when both rank on page one or two and the
 * leading page doesn't take most of the clicks.
 */
export function findCannibalization(rows: readonly QueryPageRow[]): CannibalizedQuery[] {
  const byQuery = new Map<string, QueryPageRow[]>();
  for (const row of rows) {
    const query = row.query.trim().toLowerCase();
    if (query) byQuery.set(query, [...(byQuery.get(query) ?? []), row]);
  }
  const found: CannibalizedQuery[] = [];
  for (const [query, queryRows] of byQuery) {
    const impressions = sum(queryRows, (row) => row.impressions);
    if (impressions < MIN_QUERY_IMPRESSIONS) continue;
    const contenders = mergeByPage(queryRows).filter(
      (row) => row.impressions / impressions >= MIN_IMPRESSION_SHARE && row.position > 0 && row.position <= MAX_CONTENDING_POSITION,
    );
    if (contenders.length < 2) continue;
    const clicks = sum(contenders, (row) => row.clicks);
    const ordered = [...contenders].sort((first, second) => second.clicks - first.clicks || first.position - second.position);
    const primaryHost = hostOf(ordered[0].page);
    const pages = ordered.map((row, index) => ({
      url: row.page,
      path: pathOfUrl(row.page),
      label: hostOf(row.page) === primaryHost ? pathOfUrl(row.page) : `${hostOf(row.page)}${pathOfUrl(row.page)}`,
      clicks: row.clicks,
      impressions: row.impressions,
      position: row.position,
      clickShare: clicks ? Math.round((row.clicks / clicks) * 100) : 0,
      isPrimary: index === 0,
    }));
    const severity = severityOf(pages, clicks);
    found.push({ query, clicks, impressions, pages, severity, advice: adviceFor(pages, severity) });
  }
  const rank: Record<CannibalizationSeverity, number> = { high: 0, medium: 1, low: 2 };
  return found.sort((first, second) => rank[first.severity] - rank[second.severity] || second.impressions - first.impressions);
}

/** Totals for the headline: queries affected, clicks the split touches and distinct pages involved. */
export function cannibalizationSummary(found: readonly CannibalizedQuery[]): { queries: number; urgent: number; clicksAtStake: number; pages: number } {
  return {
    queries: found.length,
    urgent: found.filter((entry) => entry.severity === 'high').length,
    clicksAtStake: Math.round(
      sum(found, (entry) =>
        sum(
          entry.pages.filter((page) => !page.isPrimary),
          (page) => page.clicks,
        ),
      ),
    ),
    pages: new Set(found.flatMap((entry) => entry.pages.map((page) => page.path))).size,
  };
}

/** Paths that compete with another page for at least one query (Pages and Site health flag them). */
export function cannibalizedPaths(found: readonly CannibalizedQuery[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const entry of found) for (const page of entry.pages) counts.set(page.path, (counts.get(page.path) ?? 0) + 1);
  return counts;
}

function severityOf(pages: readonly CompetingPage[], clicks: number): CannibalizationSeverity {
  const onFirstTwoPages = pages.filter((page) => page.position <= 20).length;
  const leaderShare = clicks ? pages[0].clicks / clicks : 1;
  if (onFirstTwoPages >= 2 && leaderShare < HEALTHY_CLICK_SHARE) return 'high';
  if (onFirstTwoPages >= 2 || leaderShare < HEALTHY_CLICK_SHARE) return 'medium';
  return 'low';
}

function adviceFor(pages: readonly CompetingPage[], severity: CannibalizationSeverity): string {
  const [primary, ...others] = pages;
  const otherPaths = others.map((page) => page.label).join(', ');
  if (severity === 'low') return `Keep ${primary.label} as the page for this query and link to it from ${otherPaths}.`;
  return `Make ${primary.label} the one page for this query: merge or redirect ${otherPaths} into it if they cover the same need, or retarget them to a different query and link to ${primary.label}.`;
}

/** Search Console can report the same page twice (http and https, with and without a trailing slash). */
function mergeByPage(rows: readonly QueryPageRow[]): QueryPageRow[] {
  const merged = new Map<string, QueryPageRow>();
  for (const row of rows) {
    const key = `${hostOf(row.page)}${pathOfUrl(row.page).replace(/(.)\/$/, '$1')}`;
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, { ...row });
      continue;
    }
    const impressions = existing.impressions + row.impressions;
    merged.set(key, {
      ...existing,
      clicks: existing.clicks + row.clicks,
      impressions,
      position: impressions ? (existing.position * existing.impressions + row.position * row.impressions) / impressions : existing.position,
    });
  }
  return [...merged.values()].map((row) => ({ ...row, position: Math.round(row.position * 10) / 10 }));
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function sum<TItem>(items: readonly TItem[], pick: (item: TItem) => number): number {
  return items.reduce((total, item) => total + pick(item), 0);
}
