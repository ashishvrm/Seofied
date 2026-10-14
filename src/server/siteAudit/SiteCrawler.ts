import 'server-only';
import type { SiteAuditSettings } from '@/domain/siteAudit/auditSettings';
import type { Logger } from '@/server/logging';
import type { PageRenderer } from './ChromiumPageRenderer';
import { CrawlScope, normalizeCrawlUrl } from './crawlUrls';
import { PageAnalyzer, type PageFacts } from './PageAnalyzer';
import { RobotsAndSitemaps } from './RobotsAndSitemaps';
import { BlockedUrlError, type HttpResponse, type SafeHttpClient } from './SafeHttpClient';

const USER_AGENTS: Record<SiteAuditSettings['userAgent'], { header: string; robotsToken: string }> = {
  seofied: { header: 'Mozilla/5.0 (compatible; SeofiedBot/1.0; site audit)', robotsToken: 'SeofiedBot' },
  googlebot_smartphone: {
    header:
      'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.6478.126 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    robotsToken: 'Googlebot',
  },
  googlebot_desktop: { header: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', robotsToken: 'Googlebot' },
};

const MAX_LINK_CHECKS = 300;
const LINK_CHECK_CONCURRENCY = 6;
const PROGRESS_INTERVAL_MS = 2_000;

export type CrawledPage = {
  url: string;
  /** 0 when the page couldn't be fetched at all. */
  statusCode: number;
  failure: string;
  contentType: string;
  responseMs: number;
  transferBytes: number;
  decodedBytes: number;
  isCompressed: boolean;
  hasHsts: boolean;
  /** Where a 3XX points (normalized), or ''. */
  redirectUrl: string;
  /** Parsed facts for HTML pages that loaded (after JavaScript when the page was rendered). */
  facts: PageFacts | null;
  /** The raw HTML's facts beside the rendered ones, when JavaScript rendering is on. */
  rendering: RenderComparison | null;
};

/** What changed when the page's JavaScript ran (or why rendering failed). */
export type RenderComparison = {
  rawWordCount: number;
  rawLinkCount: number;
  rawCanonicalUrl: string;
  rawIsNoindex: boolean;
  consoleErrors: number;
  /** The first script error, to show in findings. */
  firstConsoleError: string;
  failedRequests: number;
  renderMs: number;
  /** Set when the page couldn't be rendered; the raw HTML's facts are used instead. */
  error: string;
};

export type CrawlResult = {
  startUrl: string;
  pages: Map<string, CrawledPage>;
  blockedByRobots: string[];
  hasRobotsTxt: boolean;
  hasSitemap: boolean;
  sitemapUrls: ReadonlySet<string>;
  /** Internal page → the internal pages linking to it. */
  inlinks: Map<string, Set<string>>;
  /** Internal page → shortest click distance from the start page (absent when only the sitemap leads there). */
  depths: Map<string, number>;
  /** External URL → the pages linking to it. */
  externalLinks: Map<string, Set<string>>;
  /** Internal image URL → the pages showing it. */
  internalImages: Map<string, Set<string>>;
  /** Status of checked images and external links (0 when unreachable). */
  linkStatuses: Map<string, number>;
  stoppedEarlyReason: string;
};

export type CrawlProgress = (crawled: number, discovered: number, message: string) => Promise<void>;

/** Raised when the person stops the audit; the crawl ends without saving results. */
export class CrawlCancelledError extends Error {}

type QueueEntry = { url: string; depth: number };

/**
 * Crawls one client's site like a search engine would: robots.txt and sitemaps first, then pages
 * breadth-first from the start URL, politely (a delay between requests, a few at a time), within
 * the page and depth limits and a time budget.
 */
export class SiteCrawler {
  private readonly scope: CrawlScope;
  private readonly agent: { header: string; robotsToken: string };
  private readonly analyzer = new PageAnalyzer();
  private readonly result: CrawlResult;
  private readonly enqueued = new Set<string>();
  private readonly linkQueue: QueueEntry[] = [];
  private readonly sitemapQueue: QueueEntry[] = [];
  private robots: RobotsAndSitemaps | null = null;
  private lastProgressAt = 0;
  private readonly startedAt = Date.now();

  constructor(
    private readonly settings: SiteAuditSettings,
    private readonly http: SafeHttpClient,
    private readonly log: Logger,
    private readonly budgetMs: number,
    /** Renders pages' JavaScript when the audit asks for it; only the worker service has one. */
    private readonly renderer: PageRenderer | null = null,
  ) {
    this.scope = new CrawlScope(settings);
    this.agent = USER_AGENTS[settings.userAgent];
    const startUrl = normalizeCrawlUrl(settings.startUrl);
    this.result = {
      startUrl,
      pages: new Map(),
      blockedByRobots: [],
      hasRobotsTxt: false,
      hasSitemap: false,
      sitemapUrls: new Set(),
      inlinks: new Map(),
      depths: new Map(),
      externalLinks: new Map(),
      internalImages: new Map(),
      linkStatuses: new Map(),
      stoppedEarlyReason: '',
    };
  }

  async crawl(onProgress: CrawlProgress): Promise<CrawlResult> {
    await onProgress(0, 1, 'Reading robots.txt and sitemaps…');
    this.robots = await RobotsAndSitemaps.load(new URL(this.result.startUrl).origin, this.http, this.agent.header, this.log);
    this.result.hasRobotsTxt = this.robots.hasRobotsTxt;
    this.result.hasSitemap = this.robots.hasSitemap;
    this.result.sitemapUrls = this.robots.sitemapUrls;

    this.enqueue(this.linkQueue, this.result.startUrl, 0);
    // Sitemap pages are crawled once the links run out; their real depth is worked out from the link graph afterwards.
    for (const url of this.robots.sitemapUrls) if (this.scope.shouldCrawl(url)) this.enqueue(this.sitemapQueue, url, 1);

    const workers = Array.from({ length: this.concurrency }, () => this.work(onProgress));
    await Promise.all(workers);

    this.computeDepths();
    await onProgress(this.result.pages.size, this.enqueued.size, 'Checking images and outbound links…');
    await this.checkLinkedResources();
    return this.result;
  }

  private get concurrency(): number {
    if (this.settings.crawlDelayMs >= 1000) return 1;
    return this.settings.crawlDelayMs >= 250 ? 3 : 5;
  }

  private async work(onProgress: CrawlProgress): Promise<void> {
    for (;;) {
      if (Date.now() - this.startedAt > this.budgetMs) {
        this.result.stoppedEarlyReason ||= `Stopped after ${Math.round(this.budgetMs / 60_000)} minutes; raise the speed or narrow the crawl to cover more pages.`;
        return;
      }
      const next = this.linkQueue.shift() ?? this.sitemapQueue.shift();
      if (!next) return;
      await this.visit(next);
      await this.reportProgress(onProgress);
      if (this.settings.crawlDelayMs) await delay(this.settings.crawlDelayMs);
    }
  }

  private async visit({ url, depth }: QueueEntry): Promise<void> {
    if (this.settings.respectRobots && this.robots && !this.robots.isAllowed(url, this.agent.robotsToken)) {
      this.result.blockedByRobots.push(url);
      return;
    }
    let response: HttpResponse;
    try {
      response = await this.http.request(url, { method: 'GET', userAgent: this.agent.header, readBody: true });
    } catch (error) {
      const failure = error instanceof BlockedUrlError ? error.message : describeNetworkError(error);
      this.result.pages.set(url, emptyPage(url, failure));
      return;
    }

    const contentType = String(response.headers['content-type'] ?? '')
      .split(';')[0]
      .trim();
    const location = response.headers.location;
    const redirectUrl = response.statusCode >= 300 && response.statusCode < 400 && location ? resolveUrl(location, url) : '';
    const isHtml = /html/i.test(contentType) && response.statusCode >= 200 && response.statusCode < 300 && response.body !== null;
    const xRobotsTag = String(response.headers['x-robots-tag'] ?? '');
    const rawFacts = isHtml ? this.analyzer.analyze(response.body as string, url, { xRobotsTag }) : null;
    const { facts, rendering } = rawFacts
      ? await this.render(url, response.body as string, contentType, xRobotsTag, rawFacts)
      : { facts: null, rendering: null };

    this.result.pages.set(url, {
      url,
      statusCode: response.statusCode,
      failure: '',
      contentType,
      responseMs: response.responseMs,
      transferBytes: response.transferBytes,
      decodedBytes: response.decodedBytes,
      isCompressed: Boolean(response.headers['content-encoding']),
      hasHsts: Boolean(response.headers['strict-transport-security']),
      redirectUrl,
      facts,
      rendering,
    });

    if (redirectUrl && this.scope.shouldCrawl(redirectUrl)) this.enqueue(this.linkQueue, redirectUrl, depth);
    if (facts) this.followLinks(url, facts, depth);
  }

  /** Runs the page's JavaScript (when asked and possible) and reads the result; falls back to the raw HTML. */
  private async render(
    url: string,
    html: string,
    contentType: string,
    xRobotsTag: string,
    rawFacts: PageFacts,
  ): Promise<{ facts: PageFacts; rendering: RenderComparison | null }> {
    if (!this.renderer || !this.settings.renderJavascript) return { facts: rawFacts, rendering: null };
    const raw = {
      rawWordCount: rawFacts.wordCount,
      rawLinkCount: rawFacts.links.length,
      rawCanonicalUrl: rawFacts.canonicalUrl,
      rawIsNoindex: rawFacts.isNoindex,
    };
    try {
      const rendered = await this.renderer.render({
        url,
        html,
        contentType,
        userAgent: this.agent.header,
        isMobile: this.settings.userAgent !== 'googlebot_desktop',
      });
      return {
        facts: this.analyzer.analyze(rendered.html, url, { xRobotsTag }),
        rendering: {
          ...raw,
          consoleErrors: rendered.consoleErrors.length,
          firstConsoleError: rendered.consoleErrors[0] ?? '',
          failedRequests: rendered.failedRequests,
          renderMs: rendered.renderMs,
          error: '',
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message.split('\n')[0].slice(0, 200) : 'Rendering failed';
      return { facts: rawFacts, rendering: { ...raw, consoleErrors: 0, firstConsoleError: '', failedRequests: 0, renderMs: 0, error: message } };
    }
  }

  private followLinks(pageUrl: string, facts: PageFacts, depth: number): void {
    for (const link of facts.links) {
      if (this.scope.isInternal(link.url)) {
        addTo(this.result.inlinks, link.url, pageUrl);
        if (depth + 1 <= this.settings.maxDepth && this.scope.shouldCrawl(link.url)) this.enqueue(this.linkQueue, link.url, depth + 1);
      } else if (/^https?:/i.test(link.url)) {
        addTo(this.result.externalLinks, link.url, pageUrl);
      }
    }
    for (const image of facts.images) if (this.scope.isInternal(image.url)) addTo(this.result.internalImages, image.url, pageUrl);
  }

  private enqueue(queue: QueueEntry[], url: string, depth: number): void {
    if (this.enqueued.has(url) || this.enqueued.size >= this.settings.maxPages) return;
    this.enqueued.add(url);
    queue.push({ url, depth });
  }

  private async reportProgress(onProgress: CrawlProgress): Promise<void> {
    if (Date.now() - this.lastProgressAt < PROGRESS_INTERVAL_MS) return;
    this.lastProgressAt = Date.now();
    await onProgress(this.result.pages.size, this.enqueued.size, `Crawling… ${this.result.pages.size} of ${this.enqueued.size} pages found so far`);
  }

  /** Shortest click distance from the start page over the links actually found. */
  private computeDepths(): void {
    const outlinks = new Map<string, string[]>();
    for (const [target, sources] of this.result.inlinks) for (const source of sources) outlinks.set(source, [...(outlinks.get(source) ?? []), target]);
    const pending = [this.result.startUrl];
    this.result.depths.set(this.result.startUrl, 0);
    while (pending.length) {
      const current = pending.shift() as string;
      const currentDepth = this.result.depths.get(current) as number;
      const redirect = this.result.pages.get(current)?.redirectUrl;
      const neighbours = [...(outlinks.get(current) ?? []), ...(redirect ? [redirect] : [])];
      for (const neighbour of neighbours) {
        if (this.result.depths.has(neighbour)) continue;
        this.result.depths.set(neighbour, redirect === neighbour ? currentDepth : currentDepth + 1);
        pending.push(neighbour);
      }
    }
  }

  /** HEAD-checks internal images and (when enabled) outbound links, a capped sample of each. */
  private async checkLinkedResources(): Promise<void> {
    const targets = [
      ...[...this.result.internalImages.keys()].slice(0, MAX_LINK_CHECKS),
      ...(this.settings.checkExternalLinks ? [...this.result.externalLinks.keys()].slice(0, MAX_LINK_CHECKS) : []),
    ];
    await runPool(targets, LINK_CHECK_CONCURRENCY, async (url) => {
      if (Date.now() - this.startedAt > this.budgetMs) return;
      this.result.linkStatuses.set(url, await this.statusOf(url));
    });
  }

  private async statusOf(url: string): Promise<number> {
    try {
      const head = await this.http.request(url, { method: 'HEAD', userAgent: this.agent.header, readBody: false, timeoutMs: 10_000 });
      if (head.statusCode !== 405 && head.statusCode !== 403 && head.statusCode !== 501) return head.statusCode;
      const get = await this.http.request(url, { method: 'GET', userAgent: this.agent.header, readBody: false, timeoutMs: 10_000 });
      return get.statusCode;
    } catch {
      return 0;
    }
  }
}

function emptyPage(url: string, failure: string): CrawledPage {
  return {
    url,
    statusCode: 0,
    failure,
    contentType: '',
    responseMs: 0,
    transferBytes: 0,
    decodedBytes: 0,
    isCompressed: false,
    hasHsts: false,
    redirectUrl: '',
    facts: null,
    rendering: null,
  };
}

function resolveUrl(reference: string, base: string): string {
  try {
    return normalizeCrawlUrl(new URL(reference, base).toString());
  } catch {
    return '';
  }
}

function addTo(map: Map<string, Set<string>>, key: string, value: string): void {
  const existing = map.get(key);
  if (existing) existing.add(value);
  else map.set(key, new Set([value]));
}

function describeNetworkError(error: unknown): string {
  const message = error instanceof Error ? error.message : 'Unknown error';
  if (/ENOTFOUND|EAI_AGAIN/.test(message)) return 'The domain name could not be found.';
  if (/ECONNREFUSED/.test(message)) return 'The server refused the connection.';
  if (/ECONNRESET|socket hang up/i.test(message)) return 'The connection was dropped.';
  if (/certificate|SSL|TLS/i.test(message)) return 'The HTTPS certificate is not valid.';
  if (/too long/i.test(message)) return 'The server took too long to respond.';
  return message.slice(0, 200);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** Runs the task over the items with at most `limit` running at once. */
export async function runPool<TItem>(items: readonly TItem[], limit: number, task: (item: TItem) => Promise<void>): Promise<void> {
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const item = items[index++];
      await task(item);
    }
  });
  await Promise.all(workers);
}
