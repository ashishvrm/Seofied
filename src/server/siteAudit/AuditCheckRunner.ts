import 'server-only';
import { findAuditCheck, type AuditCheckKey, type AuditSeverity, type AuditCategory } from '@/domain/siteAudit/auditChecks';
import { rateWebVital } from '@/domain/siteAudit/coreWebVitals';
import type { PageIssueTally } from '@/domain/siteAudit/auditScoring';
import { PageAnalyzer } from './PageAnalyzer';
import type { PageSpeedMeasurement } from '@/domain/siteAudit/coreWebVitals';
import type { CrawlResult, CrawledPage } from './SiteCrawler';

const TITLE_MAX = 60;
const TITLE_MIN = 30;
const THIN_PAGE_WORDS = 200;
const DUPLICATE_MIN_WORDS = 50;
const SLOW_RESPONSE_MS = 1500;
const LARGE_HTML_BYTES = 1024 * 1024;
const COMPRESSIBLE_BYTES = 10 * 1024;
const MAX_LINKS = 300;
const DEEP_PAGE_CLICKS = 3;
const LONG_URL_CHARACTERS = 115;
/** Sites often refuse bots with 401/403/429; that isn't a broken link. */
const BOT_REFUSAL_STATUSES = new Set([401, 403, 429]);
/** Rendered pages with at least this many words, and twice what the raw HTML has, depend on JavaScript for their text. */
const JS_CONTENT_MIN_WORDS = 100;
const JS_SHARE_THRESHOLD = 0.5;
/** Links JavaScript must add before it counts as depending on it. */
const JS_LINKS_MIN = 5;

export type CheckOutcome = {
  key: AuditCheckKey;
  severity: AuditSeverity;
  category: AuditCategory;
  /** Affected URL → what's wrong there. */
  findings: Map<string, string>;
};

/** Runs every check over a finished crawl (and PageSpeed results), skipping the ones the client ignores. */
export class AuditCheckRunner {
  private readonly found = new Map<AuditCheckKey, Map<string, string[]>>();
  private readonly pages: CrawledPage[];
  private readonly htmlPages: (CrawledPage & { facts: NonNullable<CrawledPage['facts']> })[];

  constructor(
    private readonly crawl: CrawlResult,
    private readonly pageSpeed: readonly PageSpeedMeasurement[],
    private readonly ignoredChecks: ReadonlySet<string>,
  ) {
    this.pages = [...crawl.pages.values()];
    this.htmlPages = this.pages.filter((page): page is CrawledPage & { facts: NonNullable<CrawledPage['facts']> } => page.facts !== null);
  }

  run(): CheckOutcome[] {
    this.statusChecks();
    this.redirectChecks();
    this.linkChecks();
    this.metadataChecks();
    this.contentChecks();
    this.technicalChecks();
    this.siteChecks();
    this.coreWebVitalChecks();
    this.renderingChecks();
    return [...this.found.entries()]
      .filter(([key]) => !this.ignoredChecks.has(key))
      .map(([key, byUrl]) => {
        const definition = findAuditCheck(key);
        if (!definition) throw new Error(`Unknown audit check "${key}"`);
        const findings = new Map([...byUrl].map(([url, details]) => [url, details.length > 1 ? `${details[0]} (+${details.length - 1} more)` : details[0]]));
        return { key, severity: definition.severity, category: definition.category, findings };
      });
  }

  /** Every crawled page with the issues found on it, for the health score. */
  static tallies(crawl: CrawlResult, outcomes: readonly CheckOutcome[]): PageIssueTally[] {
    const byUrl = new Map<string, { severity: AuditSeverity; category: AuditCategory }[]>([...crawl.pages.keys()].map((url) => [url, []]));
    for (const outcome of outcomes) {
      for (const url of outcome.findings.keys()) byUrl.get(url)?.push({ severity: outcome.severity, category: outcome.category });
    }
    return [...byUrl].map(([url, issues]) => ({ url, issues }));
  }

  private add(key: AuditCheckKey, url: string, detail: string): void {
    const byUrl = this.found.get(key) ?? new Map<string, string[]>();
    byUrl.set(url, [...(byUrl.get(url) ?? []), detail]);
    this.found.set(key, byUrl);
  }

  private inlinkCount(url: string): number {
    return this.crawl.inlinks.get(url)?.size ?? 0;
  }

  private isIndexable(page: CrawledPage): boolean {
    if (!page.facts || page.statusCode < 200 || page.statusCode >= 300 || page.facts.isNoindex) return false;
    return !page.facts.canonicalUrl || page.facts.canonicalUrl === page.url;
  }

  private statusChecks(): void {
    for (const page of this.pages) {
      const linked = this.inlinkCount(page.url);
      const linkedFrom = linked ? ` · linked from ${linked} page${linked === 1 ? '' : 's'}` : '';
      if (page.statusCode === 0) this.add('unreachable', page.url, page.failure || 'Could not be fetched');
      else if (page.statusCode >= 500) this.add('http_5xx', page.url, `Returned ${page.statusCode}${linkedFrom}`);
      else if (page.statusCode >= 400) this.add('http_4xx', page.url, `Returned ${page.statusCode}${linkedFrom}`);
      if (page.statusCode === 302 || page.statusCode === 307) this.add('temporary_redirects', page.url, `${page.statusCode} to ${page.redirectUrl}`);
    }
    for (const url of this.crawl.blockedByRobots) this.add('blocked_by_robots', url, 'Disallowed in robots.txt');
  }

  private redirectChecks(): void {
    for (const page of this.pages) {
      if (!page.redirectUrl) continue;
      const chain = [page.url];
      let current = page.redirectUrl;
      let isLoop = false;
      while (current) {
        if (chain.includes(current)) {
          isLoop = true;
          break;
        }
        chain.push(current);
        current = this.crawl.pages.get(current)?.redirectUrl ?? '';
      }
      if (isLoop) this.add('redirect_loop', page.url, [...chain, current].join(' → '));
      else if (chain.length > 2) this.add('redirect_chain', page.url, `${chain.length - 1} hops: ${chain.join(' → ')}`);
    }
  }

  private linkChecks(): void {
    for (const page of this.pages) {
      const sources = this.crawl.inlinks.get(page.url);
      if (!sources) continue;
      const isBroken = page.statusCode === 0 || page.statusCode >= 400;
      for (const source of sources) {
        if (isBroken) this.add('broken_internal_links', source, `Links to ${page.url} (${page.statusCode || 'unreachable'})`);
        else if (page.redirectUrl) this.add('links_to_redirects', source, `Links to ${page.url}, which redirects`);
      }
    }
    for (const [image, sources] of this.crawl.internalImages) {
      const status = this.crawl.linkStatuses.get(image);
      if (status === undefined || (status > 0 && status < 400)) continue;
      for (const source of sources) this.add('broken_internal_images', source, `${image} (${status || 'unreachable'})`);
    }
    for (const [link, sources] of this.crawl.externalLinks) {
      const status = this.crawl.linkStatuses.get(link);
      if (status === undefined || BOT_REFUSAL_STATUSES.has(status) || (status > 0 && status < 400)) continue;
      for (const source of sources) this.add('broken_external_links', source, `${link} (${status || 'unreachable'})`);
    }
    for (const page of this.htmlPages) {
      const internalNofollow = page.facts.links.filter((link) => link.isNofollow && this.crawl.inlinks.has(link.url)).length;
      if (internalNofollow) this.add('nofollow_internal_links', page.url, `${internalNofollow} nofollow internal link${internalNofollow === 1 ? '' : 's'}`);
      if (page.facts.links.length > MAX_LINKS) this.add('too_many_links', page.url, `${page.facts.links.length} links`);
    }
  }

  private metadataChecks(): void {
    const titled = this.htmlPages.filter((page) => page.statusCode < 300);
    for (const page of titled) {
      const { title, metaDescription } = page.facts;
      if (!title) this.add('missing_title', page.url, 'No <title>');
      else if (title.length > TITLE_MAX) this.add('title_too_long', page.url, `${title.length} characters: “${title}”`);
      else if (title.length < TITLE_MIN) this.add('title_too_short', page.url, `${title.length} characters: “${title}”`);
      if (!metaDescription) this.add('missing_meta_description', page.url, 'No meta description');
    }
    const indexable = titled.filter((page) => this.isIndexable(page));
    this.flagDuplicates(indexable, (page) => page.facts.title, 'duplicate_title');
    this.flagDuplicates(indexable, (page) => page.facts.metaDescription, 'duplicate_meta_description');
  }

  private contentChecks(): void {
    const indexable = this.htmlPages.filter((page) => this.isIndexable(page));
    for (const page of this.htmlPages.filter((candidate) => candidate.statusCode < 300)) {
      const { h1s, images } = page.facts;
      if (!h1s.length) this.add('missing_h1', page.url, 'No <h1>');
      else if (h1s.length > 1) this.add('multiple_h1', page.url, `${h1s.length} H1s`);
      const withoutAlt = images.filter((image) => !image.hasAlt).length;
      if (withoutAlt) this.add('images_missing_alt', page.url, `${withoutAlt} image${withoutAlt === 1 ? '' : 's'} without alt`);
    }
    for (const page of indexable) if (page.facts.wordCount < THIN_PAGE_WORDS) this.add('low_word_count', page.url, `${page.facts.wordCount} words`);
    this.flagDuplicates(
      indexable.filter((page) => page.facts.wordCount >= DUPLICATE_MIN_WORDS),
      (page) => page.facts.contentHash,
      'duplicate_content',
    );
  }

  private technicalChecks(): void {
    for (const page of this.pages) {
      if (page.url.length > LONG_URL_CHARACTERS) this.add('long_urls', page.url, `${page.url.length} characters`);
      const path = new URL(page.url).pathname;
      if (/[A-Z_]/.test(path)) this.add('url_format', page.url, /_/.test(path) ? 'Uses underscores' : 'Uses uppercase letters');
      if (page.url.startsWith('http:') && page.statusCode > 0 && !page.redirectUrl.startsWith('https:')) this.add('not_https', page.url, 'Served over HTTP');
      const depth = this.crawl.depths.get(page.url);
      if (depth !== undefined && depth > DEEP_PAGE_CLICKS && page.statusCode < 300) this.add('deep_pages', page.url, `${depth} clicks from the start page`);
    }
    for (const page of this.htmlPages) {
      const { facts } = page;
      if (page.responseMs > SLOW_RESPONSE_MS) this.add('slow_response', page.url, `${(page.responseMs / 1000).toFixed(1)} s to respond`);
      if (page.decodedBytes > LARGE_HTML_BYTES) this.add('large_html', page.url, `${(page.decodedBytes / 1024 / 1024).toFixed(1)} MB of HTML`);
      if (!page.isCompressed && page.decodedBytes > COMPRESSIBLE_BYTES)
        this.add('uncompressed', page.url, `${Math.round(page.decodedBytes / 1024)} KB sent uncompressed`);
      if (facts.insecureResources.length)
        this.add(
          'mixed_content',
          page.url,
          `Loads ${facts.insecureResources[0]}${facts.insecureResources.length > 1 ? ` and ${facts.insecureResources.length - 1} more` : ''}`,
        );
      if (!facts.hasViewport) this.add('missing_viewport', page.url, 'No viewport meta tag');
      if (!facts.htmlLang) this.add('missing_lang', page.url, 'No lang attribute on <html>');
      const invalidHreflang = facts.hreflangValues.filter((value) => !PageAnalyzer.isValidHreflang(value));
      if (invalidHreflang.length) this.add('invalid_hreflang', page.url, `Invalid: ${invalidHreflang.join(', ')}`);
      if (facts.invalidJsonLdBlocks)
        this.add(
          'invalid_structured_data',
          page.url,
          `${facts.invalidJsonLdBlocks} JSON-LD block${facts.invalidJsonLdBlocks === 1 ? '' : 's'} can’t be parsed`,
        );
      if (facts.isNoindex) this.add('noindex_pages', page.url, 'noindex');
      this.canonicalChecks(page);
      if (this.isIndexable(page)) {
        if (!facts.hasStructuredData) this.add('missing_structured_data', page.url, 'No JSON-LD or microdata');
        if (!facts.hasOpenGraph) this.add('missing_open_graph', page.url, 'No og:title / og:image');
      }
    }
  }

  private canonicalChecks(page: CrawledPage & { facts: NonNullable<CrawledPage['facts']> }): void {
    const canonical = page.facts.canonicalUrl;
    if (!canonical || canonical === page.url) return;
    const target = this.crawl.pages.get(canonical);
    if (target && (target.statusCode === 0 || target.statusCode >= 300)) {
      this.add('canonical_broken', page.url, `Canonical ${canonical} returns ${target.statusCode || 'nothing'}`);
    } else {
      this.add('canonical_to_other', page.url, `Canonical: ${canonical}`);
    }
  }

  private siteChecks(): void {
    const start = this.crawl.startUrl;
    if (!this.crawl.hasRobotsTxt) this.add('missing_robots_txt', start, '/robots.txt not found');
    if (!this.crawl.hasSitemap) this.add('missing_sitemap', start, 'No sitemap at /sitemap.xml or in robots.txt');
    const startPage = this.crawl.pages.get(start);
    if (startPage && start.startsWith('https:') && startPage.statusCode > 0 && !startPage.hasHsts)
      this.add('missing_hsts', start, 'No Strict-Transport-Security header');
    for (const url of this.crawl.sitemapUrls) {
      const page = this.crawl.pages.get(url);
      if (!page) continue;
      if (page.statusCode !== 200)
        this.add('sitemap_broken_urls', url, page.redirectUrl ? `Redirects to ${page.redirectUrl}` : `Returns ${page.statusCode || 'nothing'}`);
      else if (url !== start && this.inlinkCount(url) === 0) this.add('orphan_sitemap_pages', url, 'Only reachable from the sitemap');
    }
    for (const page of this.htmlPages) {
      if (page.url !== start && page.statusCode < 300 && this.inlinkCount(page.url) === 1) this.add('single_inlink', page.url, 'Linked from 1 page');
    }
  }

  private coreWebVitalChecks(): void {
    for (const result of this.pageSpeed) {
      if (result.strategy !== 'mobile' || result.error) continue;
      const poorField = result.field.overall === 'poor';
      const poorLab =
        (result.lab.lcp !== undefined && rateWebVital('lcp', result.lab.lcp) === 'poor') ||
        (result.lab.cls !== undefined && rateWebVital('cls', result.lab.cls) === 'poor');
      if (poorField || poorLab)
        this.add(
          'poor_core_web_vitals',
          result.url,
          poorField ? 'Real visitors on mobile rate it poor' : `Mobile performance score ${result.performanceScore ?? '—'}`,
        );
    }
  }

  /** Raw HTML against the rendered page, for audits that ran JavaScript. */
  private renderingChecks(): void {
    for (const page of this.htmlPages) {
      const raw = page.rendering;
      if (!raw) continue;
      if (raw.error) {
        this.add('javascript_render_failed', page.url, raw.error);
        continue;
      }
      const rendered = page.facts;
      if (raw.rawIsNoindex !== rendered.isNoindex)
        this.add('javascript_changes_robots', page.url, rendered.isNoindex ? 'JavaScript adds noindex' : 'JavaScript removes noindex');
      if (raw.rawCanonicalUrl !== rendered.canonicalUrl)
        this.add('javascript_changes_canonical', page.url, `${raw.rawCanonicalUrl || 'none'} → ${rendered.canonicalUrl || 'none'}`);
      if (rendered.wordCount >= JS_CONTENT_MIN_WORDS && raw.rawWordCount < rendered.wordCount * JS_SHARE_THRESHOLD)
        this.add('content_needs_javascript', page.url, `${raw.rawWordCount} words without JavaScript, ${rendered.wordCount} with`);
      if (rendered.links.length - raw.rawLinkCount >= JS_LINKS_MIN && raw.rawLinkCount < rendered.links.length * JS_SHARE_THRESHOLD)
        this.add('links_need_javascript', page.url, `${raw.rawLinkCount} links without JavaScript, ${rendered.links.length} with`);
      if (raw.consoleErrors)
        this.add(
          'javascript_errors',
          page.url,
          `${raw.consoleErrors} error${raw.consoleErrors === 1 ? '' : 's'} in the console${raw.firstConsoleError ? `, e.g. “${raw.firstConsoleError.slice(0, 120)}”` : ''}`,
        );
    }
  }

  private flagDuplicates<TPage extends CrawledPage>(pages: readonly TPage[], keyOf: (page: TPage) => string, check: AuditCheckKey): void {
    const groups = new Map<string, TPage[]>();
    for (const page of pages) {
      const key = keyOf(page).trim().toLowerCase();
      if (key) groups.set(key, [...(groups.get(key) ?? []), page]);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      for (const page of group)
        this.add(check, page.url, `Same as ${group.length - 1} other page${group.length === 2 ? '' : 's'}, e.g. ${group.find((other) => other !== page)?.url}`);
    }
  }
}
