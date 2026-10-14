import type { AuditCheckResult, AuditPage } from './siteAudit';

/** The columns the insights need, for every crawled page (lighter than a full page row). */
export type CrawledPageStats = Pick<
  AuditPage,
  'url' | 'statusCode' | 'depth' | 'isIndexable' | 'responseMs' | 'inlinks' | 'wordCount' | 'errorCount' | 'warningCount'
>;

export type Bucket = { label: string; count: number };

/** Under this many words a page rarely satisfies a search. */
export const THIN_CONTENT_WORDS = 300;
/** Pages this many clicks from the start page are hard for people and crawlers to reach. */
export const DEEP_PAGE_DEPTH = 4;
/** Server responses slower than this hurt crawling and Core Web Vitals. */
export const SLOW_RESPONSE_MS = 1_000;
const LISTED = 5;

export type CrawlInsights = {
  total: number;
  statusCodes: Bucket[];
  depth: Bucket[];
  responseTimes: Bucket[];
  wordCounts: Bucket[];
  indexable: number;
  notIndexable: number;
  /** Pages in the sitemap that no internal link reaches. */
  orphans: CrawledPageStats[];
  orphanCount: number;
  /** Linked pages only one internal link points to. */
  weaklyLinked: CrawledPageStats[];
  weaklyLinkedCount: number;
  thinCount: number;
  deepCount: number;
  slowCount: number;
  slowest: CrawledPageStats[];
  medianResponseMs: number | null;
};

const isOk = (page: CrawledPageStats) => page.statusCode >= 200 && page.statusCode < 300;

/** The shape of the crawl: status codes, depth, speed, content length, indexability and internal linking. */
export function crawlInsights(pages: readonly CrawledPageStats[]): CrawlInsights {
  const ok = pages.filter(isOk);
  const html = ok.filter((page) => page.wordCount > 0);
  const orphans = ok.filter((page) => page.depth === null);
  const weaklyLinked = ok.filter((page) => page.depth !== null && page.depth > 0 && page.inlinks <= 1 && page.isIndexable);
  const slow = ok.filter((page) => page.responseMs > SLOW_RESPONSE_MS);
  const responseTimes = ok.map((page) => page.responseMs).sort((first, second) => first - second);
  return {
    total: pages.length,
    statusCodes: [
      { label: '2xx OK', count: ok.length },
      { label: '3xx Redirect', count: pages.filter((page) => page.statusCode >= 300 && page.statusCode < 400).length },
      { label: '4xx Not found / blocked', count: pages.filter((page) => page.statusCode >= 400 && page.statusCode < 500).length },
      { label: '5xx Server error', count: pages.filter((page) => page.statusCode >= 500).length },
      { label: 'No response', count: pages.filter((page) => page.statusCode === 0).length },
    ],
    depth: [
      { label: 'Start page', count: pages.filter((page) => page.depth === 0).length },
      { label: '1 click', count: pages.filter((page) => page.depth === 1).length },
      { label: '2 clicks', count: pages.filter((page) => page.depth === 2).length },
      { label: '3 clicks', count: pages.filter((page) => page.depth === 3).length },
      { label: `${DEEP_PAGE_DEPTH}+ clicks`, count: pages.filter((page) => page.depth !== null && page.depth >= DEEP_PAGE_DEPTH).length },
      { label: 'Orphan (sitemap only)', count: pages.filter((page) => page.depth === null).length },
    ],
    responseTimes: [
      { label: 'Under 300 ms', count: ok.filter((page) => page.responseMs < 300).length },
      { label: '300–800 ms', count: ok.filter((page) => page.responseMs >= 300 && page.responseMs < 800).length },
      { label: '0.8–1.5 s', count: ok.filter((page) => page.responseMs >= 800 && page.responseMs < 1_500).length },
      { label: 'Over 1.5 s', count: ok.filter((page) => page.responseMs >= 1_500).length },
    ],
    wordCounts: [
      { label: `Under ${THIN_CONTENT_WORDS} words`, count: html.filter((page) => page.wordCount < THIN_CONTENT_WORDS).length },
      { label: '300–800', count: html.filter((page) => page.wordCount >= THIN_CONTENT_WORDS && page.wordCount < 800).length },
      { label: '800–1,500', count: html.filter((page) => page.wordCount >= 800 && page.wordCount < 1_500).length },
      { label: '1,500+', count: html.filter((page) => page.wordCount >= 1_500).length },
    ],
    indexable: ok.filter((page) => page.isIndexable).length,
    notIndexable: ok.filter((page) => !page.isIndexable).length,
    orphans: orphans.slice(0, LISTED),
    orphanCount: orphans.length,
    weaklyLinked: weaklyLinked.slice(0, LISTED),
    weaklyLinkedCount: weaklyLinked.length,
    thinCount: html.filter((page) => page.wordCount < THIN_CONTENT_WORDS && page.isIndexable).length,
    deepCount: pages.filter((page) => page.depth !== null && page.depth >= DEEP_PAGE_DEPTH).length,
    slowCount: slow.length,
    slowest: [...slow].sort((first, second) => second.responseMs - first.responseMs).slice(0, LISTED),
    medianResponseMs: responseTimes.length ? responseTimes[Math.floor(responseTimes.length / 2)] : null,
  };
}

export type CheckChange = { checkKey: string; severity: AuditCheckResult['severity']; before: number; after: number };

/** What changed between two audits: checks that appeared, cleared, got worse or got better. */
export function auditChanges(
  current: readonly AuditCheckResult[],
  previous: readonly AuditCheckResult[],
): { appeared: CheckChange[]; cleared: CheckChange[]; worse: CheckChange[]; better: CheckChange[] } {
  const before = new Map(previous.map((check) => [check.checkKey, check]));
  const after = new Map(current.map((check) => [check.checkKey, check]));
  const change = (check: AuditCheckResult): CheckChange => ({
    checkKey: check.checkKey,
    severity: check.severity,
    before: before.get(check.checkKey)?.affectedCount ?? 0,
    after: after.get(check.checkKey)?.affectedCount ?? 0,
  });
  const changed = current.filter((check) => before.has(check.checkKey)).map(change);
  const bySize = (first: CheckChange, second: CheckChange) => Math.abs(second.after - second.before) - Math.abs(first.after - first.before);
  return {
    appeared: current
      .filter((check) => !before.has(check.checkKey))
      .map(change)
      .sort(bySize),
    cleared: previous
      .filter((check) => !after.has(check.checkKey))
      .map(change)
      .sort(bySize),
    worse: changed.filter((entry) => entry.after > entry.before).sort(bySize),
    better: changed.filter((entry) => entry.after < entry.before).sort(bySize),
  };
}
