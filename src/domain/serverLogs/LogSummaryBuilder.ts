import type { Crawler, Visitor } from './crawlers';
import { isSmartphoneCrawler } from './crawlers';
import type { LogFormat, ParsedLine } from './LogLineParser';
import { bucketOf, type CrawledPath, type CrawlerStats, type LogSummary, type StatusBuckets } from './logSummary';

/** What the DNS check said about a crawler's address. */
export type Verification = 'verified' | 'fake' | 'unchecked';

/** Distinct paths remembered per list; beyond this, new paths are counted but not listed. */
const MAX_TRACKED_PATHS = 50_000;
const MAX_LISTED_PATHS = 3_000;
const MAX_ERROR_PATHS = 200;
const MAX_SECTIONS = 30;
const MAX_AI_PATHS = 200;
/** Keeps the stored summary well inside the database's 1 MB limit. */
const MAX_SUMMARY_CHARS = 800_000;
const ASSET = /\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|bmp|woff2?|ttf|otf|eot|mp4|webm|mp3)$/i;

type CrawlerTally = Omit<CrawlerStats, 'uniquePaths' | 'firstSeen' | 'lastSeen' | 'canVerify'> & {
  paths: Set<string>;
  first: number;
  last: number;
  canVerify: boolean;
};
type PathTally = { hits: number; status: number; last: number };

/**
 * Turns parsed log lines into a LogSummary, one line at a time and in bounded memory: per-crawler
 * totals, Googlebot's day-by-day activity, where its crawl budget went, its most- and wrongly-
 * requested paths, and what AI crawlers read. Impostors (failed DNS checks) are counted, never
 * mixed into the real crawler's figures.
 */
export class LogSummaryBuilder {
  private readonly formats: Partial<Record<LogFormat, number>> = {};
  private readonly totals = { requests: 0, humans: 0, otherBots: 0, crawlers: 0, impostors: 0 };
  private readonly crawlers = new Map<string, CrawlerTally>();
  private readonly googlebotDaily = new Map<string, { hits: number; errors: number; redirects: number }>();
  private readonly googlebotPaths = new Map<string, PathTally>();
  private readonly sections = new Map<string, { hits: number; paths: Set<string> }>();
  private readonly aiPaths = new Map<string, { hits: number; crawlers: Set<string> }>();
  private readonly budget = { total: 0, parameterUrls: 0, redirects: 0, errors: 0, assets: 0 };
  private googlebotSmartphone = 0;
  private googlebotDesktop = 0;
  private googlebotPathsTruncated = false;
  private earliest = Infinity;
  private latest = -Infinity;

  add({ entry, format }: ParsedLine, visitor: Visitor, verification: Verification = 'unchecked'): void {
    this.formats[format] = (this.formats[format] ?? 0) + 1;
    this.totals.requests += 1;
    const time = entry.time?.getTime() ?? null;
    if (time !== null) {
      this.earliest = Math.min(this.earliest, time);
      this.latest = Math.max(this.latest, time);
    }
    if (visitor.kind === 'human') {
      this.totals.humans += 1;
      return;
    }
    if (visitor.kind === 'other_bot') {
      this.totals.otherBots += 1;
      return;
    }
    const tally = this.tallyFor(visitor.crawler);
    if (verification === 'fake') {
      tally.fakeHits += 1;
      this.totals.impostors += 1;
      return;
    }
    this.totals.crawlers += 1;
    tally.hits += 1;
    if (verification === 'verified') tally.verifiedHits += 1;
    tally.statuses[bucketOf(entry.status)] += 1;
    if (tally.paths.size < MAX_TRACKED_PATHS) tally.paths.add(entry.path);
    if (time !== null) {
      tally.first = Math.min(tally.first, time);
      tally.last = Math.max(tally.last, time);
    }
    if (visitor.crawler.key === 'googlebot') this.addGooglebot(entry.path, entry.hasQuery, entry.status, entry.userAgent, time);
    if (visitor.crawler.group === 'ai') this.addAi(entry.path, visitor.crawler.label);
  }

  /** The summary, plus the period the log covers. */
  build(): { summary: LogSummary; periodStart: Date | null; periodEnd: Date | null } {
    const summary = this.summarize(MAX_LISTED_PATHS);
    let listed = MAX_LISTED_PATHS;
    let fitted = summary;
    while (JSON.stringify(fitted).length > MAX_SUMMARY_CHARS && listed > 100) {
      listed = Math.floor(listed / 2);
      fitted = this.summarize(listed);
    }
    return {
      summary: fitted,
      periodStart: Number.isFinite(this.earliest) ? new Date(this.earliest) : null,
      periodEnd: Number.isFinite(this.latest) ? new Date(this.latest) : null,
    };
  }

  private summarize(listedPaths: number): LogSummary {
    const paths = [...this.googlebotPaths.entries()].map(([path, tally]) => toCrawledPath(path, tally));
    const byHits = paths.sort((a, b) => b.hits - a.hits || a.path.localeCompare(b.path));
    return {
      version: 1,
      formats: { ...this.formats },
      totals: { ...this.totals },
      crawlers: [...this.crawlers.values()]
        .map(({ paths: seen, first, last, ...stats }) => ({
          ...stats,
          uniquePaths: seen.size,
          firstSeen: Number.isFinite(first) ? new Date(first).toISOString() : null,
          lastSeen: Number.isFinite(last) ? new Date(last).toISOString() : null,
        }))
        .sort((a, b) => b.hits - a.hits || b.fakeHits - a.fakeHits),
      googlebot: {
        smartphoneHits: this.googlebotSmartphone,
        desktopHits: this.googlebotDesktop,
        daily: [...this.googlebotDaily.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, day]) => ({ date, ...day })),
        budget: { ...this.budget },
        sections: [...this.sections.entries()]
          .map(([section, tally]) => ({ section, hits: tally.hits, paths: tally.paths.size }))
          .sort((a, b) => b.hits - a.hits)
          .slice(0, MAX_SECTIONS),
        paths: byHits.slice(0, listedPaths),
        pathsTruncated: this.googlebotPathsTruncated || byHits.length > listedPaths,
        errorPaths: byHits.filter((path) => path.status >= 400).slice(0, MAX_ERROR_PATHS),
      },
      ai: {
        paths: [...this.aiPaths.entries()]
          .map(([path, tally]) => ({ path, hits: tally.hits, crawlers: [...tally.crawlers].sort() }))
          .sort((a, b) => b.hits - a.hits || a.path.localeCompare(b.path))
          .slice(0, MAX_AI_PATHS),
      },
    };
  }

  private tallyFor(crawler: Crawler): CrawlerTally {
    let tally = this.crawlers.get(crawler.key);
    if (!tally) {
      tally = {
        key: crawler.key,
        label: crawler.label,
        group: crawler.group,
        hits: 0,
        verifiedHits: 0,
        fakeHits: 0,
        statuses: emptyBuckets(),
        paths: new Set(),
        first: Infinity,
        last: -Infinity,
        canVerify: crawler.verifiedBy.length > 0,
      };
      this.crawlers.set(crawler.key, tally);
    }
    return tally;
  }

  private addGooglebot(path: string, hasQuery: boolean, status: number, userAgent: string, time: number | null): void {
    if (isSmartphoneCrawler(userAgent)) this.googlebotSmartphone += 1;
    else this.googlebotDesktop += 1;

    const bucket = bucketOf(status);
    this.budget.total += 1;
    if (hasQuery) this.budget.parameterUrls += 1;
    if (bucket === 'redirect') this.budget.redirects += 1;
    if (bucket === 'clientError' || bucket === 'serverError') this.budget.errors += 1;
    if (ASSET.test(path)) this.budget.assets += 1;

    if (time !== null) {
      const date = new Date(time).toISOString().slice(0, 10);
      const day = this.googlebotDaily.get(date) ?? { hits: 0, errors: 0, redirects: 0 };
      day.hits += 1;
      if (bucket === 'clientError' || bucket === 'serverError') day.errors += 1;
      if (bucket === 'redirect') day.redirects += 1;
      this.googlebotDaily.set(date, day);
    }

    const known = this.googlebotPaths.get(path);
    if (known) {
      known.hits += 1;
      if (time === null || time >= known.last) {
        known.status = status;
        if (time !== null) known.last = time;
      }
    } else if (this.googlebotPaths.size < MAX_TRACKED_PATHS) {
      this.googlebotPaths.set(path, { hits: 1, status, last: time ?? -Infinity });
    } else {
      this.googlebotPathsTruncated = true;
    }

    const section = sectionOf(path);
    const sectionTally = this.sections.get(section) ?? { hits: 0, paths: new Set<string>() };
    sectionTally.hits += 1;
    if (sectionTally.paths.size < MAX_TRACKED_PATHS) sectionTally.paths.add(path);
    this.sections.set(section, sectionTally);
  }

  private addAi(path: string, label: string): void {
    const known = this.aiPaths.get(path);
    if (known) {
      known.hits += 1;
      known.crawlers.add(label);
    } else if (this.aiPaths.size < MAX_TRACKED_PATHS) {
      this.aiPaths.set(path, { hits: 1, crawlers: new Set([label]) });
    }
  }
}

/** "/blog/post" → "/blog/"; top-level pages ("/", "/about") → "/". */
export function sectionOf(path: string): string {
  const segment = /^\/([^/]+)\//.exec(path);
  return segment ? `/${segment[1]}/` : '/';
}

function toCrawledPath(path: string, tally: PathTally): CrawledPath {
  return { path, hits: tally.hits, status: tally.status, lastSeen: Number.isFinite(tally.last) ? new Date(tally.last).toISOString() : null };
}

function emptyBuckets(): StatusBuckets {
  return { success: 0, redirect: 0, clientError: 0, serverError: 0 };
}
