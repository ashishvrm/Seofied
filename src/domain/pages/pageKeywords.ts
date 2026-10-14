import type { QueryPageRow } from '../datasets/analyticsDatasets';
import type { PageSummary } from '../datasets/pageDatasets';

/** "https://site.com/therapy/anxiety?x=1" → "/therapy/anxiety" (pages are keyed by path). */
export function pathOfUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname || '/';
  } catch {
    return url;
  }
}

/**
 * Fills each page's keyword count and top keyword from Search Console's query × page pairs, for
 * pages whose inventory came without them (GA4 landing pages know visits, not queries).
 */
export function withSearchKeywords(pages: readonly PageSummary[], rows: readonly QueryPageRow[]): PageSummary[] {
  const byPath = new Map<string, QueryPageRow[]>();
  for (const row of rows) {
    const path = pathOfUrl(row.page);
    byPath.set(path, [...(byPath.get(path) ?? []), row]);
  }
  return pages.map((page) => {
    if (page.rankingKeywords > 0) return page;
    const queries = byPath.get(page.path);
    if (!queries?.length) return page;
    const top = [...queries].sort((first, second) => second.clicks - first.clicks)[0];
    return { ...page, rankingKeywords: new Set(queries.map((row) => row.query)).size, topKeyword: top.query };
  });
}
