import type { CrawledPageStats } from '@/domain/siteAudit/crawlInsights';
import type { CrawledPath, LogSummary } from './logSummary';

const LISTED = 100;
/** Requested by every crawler for reasons other than indexing; not pages. */
const NOT_PAGES =
  /^\/(?:robots\.txt|favicon\.ico|sitemap[^/]*\.xml|ads\.txt|\.well-known\/.*)$|\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|xml|txt|json)$/i;

export type WastedCrawl = { path: string; hits: number; reason: 'noindex' | 'redirect' | 'broken' };

/** The site audit (what the site links to) against the log (what Googlebot actually requested). */
export type LogCoverage = {
  /** Indexable pages the audit found. */
  indexablePages: number;
  /** How many of them Googlebot requested in the log's period. */
  crawledIndexablePages: number;
  notCrawled: { count: number; pages: { path: string; inlinks: number }[] };
  /** Pages Googlebot requests that the audit never reached through links: orphans or old URLs. */
  notLinked: { count: number; paths: CrawledPath[] };
  /** Googlebot requests spent on pages that can't rank: noindex, redirects, broken. */
  wasted: { hits: number; paths: WastedCrawl[] };
  /** Googlebot's path list was capped, so "not crawled" may include pages it did request. */
  isPartial: boolean;
};

export function compareLogWithAudit(summary: LogSummary, auditPages: readonly CrawledPageStats[]): LogCoverage {
  const requested = new Map<string, CrawledPath>();
  for (const path of summary.googlebot.paths) {
    const key = normalizePath(path.path);
    const known = requested.get(key);
    requested.set(key, known ? { ...known, hits: known.hits + path.hits } : path);
  }

  const audited = new Map<string, CrawledPageStats>();
  for (const page of auditPages) {
    const key = pathOf(page.url);
    if (key !== null && !audited.has(key)) audited.set(key, page);
  }

  const indexable = [...audited.entries()].filter(([, page]) => page.isIndexable && page.statusCode >= 200 && page.statusCode < 300);
  const notCrawled = indexable
    .filter(([path]) => !requested.has(path))
    .map(([path, page]) => ({ path, inlinks: page.inlinks }))
    .sort((a, b) => b.inlinks - a.inlinks || a.path.localeCompare(b.path));

  const notLinked = [...requested.entries()]
    .filter(([path, crawled]) => !audited.has(path) && crawled.status >= 200 && crawled.status < 300 && !NOT_PAGES.test(path))
    .map(([, crawled]) => crawled)
    .sort((a, b) => b.hits - a.hits);

  const wasted: WastedCrawl[] = [];
  for (const [path, crawled] of requested) {
    const page = audited.get(path);
    if (!page) continue;
    const reason = wasteReason(page);
    if (reason) wasted.push({ path, hits: crawled.hits, reason });
  }
  wasted.sort((a, b) => b.hits - a.hits);

  return {
    indexablePages: indexable.length,
    crawledIndexablePages: indexable.length - notCrawled.length,
    notCrawled: { count: notCrawled.length, pages: notCrawled.slice(0, LISTED) },
    notLinked: { count: notLinked.length, paths: notLinked.slice(0, LISTED) },
    wasted: { hits: wasted.reduce((sum, path) => sum + path.hits, 0), paths: wasted.slice(0, LISTED) },
    isPartial: summary.googlebot.pathsTruncated,
  };
}

function wasteReason(page: CrawledPageStats): WastedCrawl['reason'] | null {
  if (page.statusCode === 0 || page.statusCode >= 400) return 'broken';
  if (page.statusCode >= 300) return 'redirect';
  if (!page.isIndexable) return 'noindex';
  return null;
}

/** "https://site/a/b/" → "/a/b". */
function pathOf(url: string): string | null {
  try {
    return normalizePath(new URL(url).pathname);
  } catch {
    return null;
  }
}

/** Trailing slashes and percent-encoding differences don't make a different page here. */
export function normalizePath(path: string): string {
  let decoded = path;
  try {
    decoded = decodeURI(path);
  } catch {
    // Keep it as written.
  }
  return decoded.length > 1 ? decoded.replace(/\/+$/, '') || '/' : decoded;
}
