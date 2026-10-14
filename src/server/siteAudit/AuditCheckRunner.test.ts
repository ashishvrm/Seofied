import { describe, expect, it } from 'vitest';
import { AuditCheckRunner } from './AuditCheckRunner';
import { PageAnalyzer } from './PageAnalyzer';
import type { CrawledPage, CrawlResult } from './SiteCrawler';

const START = 'https://example.com/';
const analyzer = new PageAnalyzer();
const body = (words: number) => Array.from({ length: words }, (_, index) => `word${index}`).join(' ');

const html = (overrides: { title?: string; description?: string; h1?: string; words?: number; extraHead?: string } = {}) =>
  `<html lang="en"><head><title>${overrides.title ?? 'A perfectly reasonable page title here'}</title>
   <meta name="description" content="${overrides.description ?? 'Unique description'}"><meta name="viewport" content="width=device-width">
   <meta property="og:title" content="x"><meta property="og:image" content="/i.png"><script type="application/ld+json">{}</script>
   ${overrides.extraHead ?? ''}</head><body><h1>${overrides.h1 ?? 'Heading'}</h1><p>${body(overrides.words ?? 400)}</p></body></html>`;

const page = (url: string, overrides: Partial<CrawledPage> & { html?: string } = {}): CrawledPage => {
  const { html: markup, ...rest } = overrides;
  const statusCode = rest.statusCode ?? 200;
  return {
    url,
    statusCode,
    failure: '',
    contentType: 'text/html',
    responseMs: 200,
    transferBytes: 1000,
    decodedBytes: 5000,
    isCompressed: true,
    hasHsts: true,
    redirectUrl: '',
    rendering: null,
    facts: statusCode >= 200 && statusCode < 300 ? analyzer.analyze(markup ?? html(), url, { xRobotsTag: '' }) : null,
    ...rest,
  };
};

const crawl = (pages: CrawledPage[], overrides: Partial<CrawlResult> = {}): CrawlResult => ({
  startUrl: START,
  pages: new Map(pages.map((entry) => [entry.url, entry])),
  blockedByRobots: [],
  hasRobotsTxt: true,
  hasSitemap: true,
  sitemapUrls: new Set(),
  inlinks: new Map(pages.map((entry) => [entry.url, new Set([START, 'https://example.com/other'])])),
  depths: new Map(pages.map((entry) => [entry.url, 1])),
  externalLinks: new Map(),
  internalImages: new Map(),
  linkStatuses: new Map(),
  stoppedEarlyReason: '',
  ...overrides,
});

const run = (result: CrawlResult, ignored: string[] = []) => new AuditCheckRunner(result, [], new Set(ignored)).run();
const keys = (result: CrawlResult) =>
  run(result)
    .map((outcome) => outcome.key)
    .sort();
const urlsFor = (result: CrawlResult, key: string) => [
  ...(run(result)
    .find((outcome) => outcome.key === key)
    ?.findings.keys() ?? []),
];

describe('AuditCheckRunner', () => {
  it('finds nothing on a healthy site', () => {
    expect(keys(crawl([page(START)]))).toEqual([]);
  });

  it('reports status problems, with how many pages link to them', () => {
    const outcomes = run(crawl([page(START), page('https://example.com/gone', { statusCode: 404 }), page('https://example.com/down', { statusCode: 503 })]));
    expect(outcomes.find((outcome) => outcome.key === 'http_4xx')?.findings.get('https://example.com/gone')).toBe('Returned 404 · linked from 2 pages');
    expect(outcomes.find((outcome) => outcome.key === 'http_5xx')?.severity).toBe('error');
    expect(outcomes.find((outcome) => outcome.key === 'broken_internal_links')?.findings.has(START)).toBe(true);
  });

  it('detects redirect chains and loops', () => {
    const chain = crawl([
      page(START),
      page('https://example.com/a', { statusCode: 301, redirectUrl: 'https://example.com/b' }),
      page('https://example.com/b', { statusCode: 301, redirectUrl: 'https://example.com/c' }),
      page('https://example.com/c'),
      page('https://example.com/x', { statusCode: 301, redirectUrl: 'https://example.com/y' }),
      page('https://example.com/y', { statusCode: 301, redirectUrl: 'https://example.com/x' }),
    ]);
    expect(urlsFor(chain, 'redirect_chain')).toEqual(['https://example.com/a']);
    expect(urlsFor(chain, 'redirect_loop').sort()).toEqual(['https://example.com/x', 'https://example.com/y']);
  });

  it('flags metadata and content problems', () => {
    const result = crawl([
      page(START),
      page('https://example.com/long', { html: html({ title: 'x'.repeat(70) }) }),
      page('https://example.com/short', { html: html({ title: 'Short' }) }),
      page('https://example.com/thin', { html: html({ words: 50, description: 'Thin page' }) }),
    ]);
    expect(urlsFor(result, 'title_too_long')).toEqual(['https://example.com/long']);
    expect(urlsFor(result, 'title_too_short')).toEqual(['https://example.com/short']);
    expect(urlsFor(result, 'low_word_count')).toEqual(['https://example.com/thin']);
  });

  it('flags duplicates among indexable pages only', () => {
    const duplicate = html({ title: 'The same title on two different pages', description: 'Same', words: 300 });
    const result = crawl([
      page(START),
      page('https://example.com/one', { html: duplicate }),
      page('https://example.com/two', { html: duplicate }),
      page('https://example.com/hidden', { html: duplicate.replace('<head>', '<head><meta name="robots" content="noindex">') }),
    ]);
    expect(urlsFor(result, 'duplicate_title').sort()).toEqual(['https://example.com/one', 'https://example.com/two']);
    expect(urlsFor(result, 'duplicate_content').sort()).toEqual(['https://example.com/one', 'https://example.com/two']);
  });

  it('checks site-wide files and HSTS on the start page', () => {
    const result = crawl([page(START, { hasHsts: false })], { hasRobotsTxt: false, hasSitemap: false });
    expect(keys(result)).toEqual(['missing_hsts', 'missing_robots_txt', 'missing_sitemap']);
  });

  it('finds orphan and broken sitemap URLs', () => {
    const result = crawl([page(START), page('https://example.com/orphan'), page('https://example.com/moved', { statusCode: 301, redirectUrl: START })], {
      sitemapUrls: new Set(['https://example.com/orphan', 'https://example.com/moved']),
      inlinks: new Map([[START, new Set(['https://example.com/orphan'])]]),
    });
    expect(urlsFor(result, 'orphan_sitemap_pages')).toEqual(['https://example.com/orphan']);
    expect(
      run(result)
        .find((outcome) => outcome.key === 'sitemap_broken_urls')
        ?.findings.get('https://example.com/moved'),
    ).toBe(`Redirects to ${START}`);
  });

  it('ignores bot refusals on external links but reports real breakage', () => {
    const result = crawl([page(START)], {
      externalLinks: new Map([
        ['https://blocked.com/', new Set([START])],
        ['https://dead.com/', new Set([START])],
      ]),
      linkStatuses: new Map([
        ['https://blocked.com/', 403],
        ['https://dead.com/', 404],
      ]),
    });
    expect(
      run(result)
        .find((outcome) => outcome.key === 'broken_external_links')
        ?.findings.get(START),
    ).toBe('https://dead.com/ (404)');
  });

  it('skips checks the client ignores', () => {
    expect(run(crawl([page(START)], { hasRobotsTxt: false }), ['missing_robots_txt'])).toEqual([]);
  });

  it('tallies issues per crawled page for the health score', () => {
    const result = crawl([page(START), page('https://example.com/gone', { statusCode: 404 })]);
    const tallies = AuditCheckRunner.tallies(result, run(result));
    expect(tallies.find((tally) => tally.url === 'https://example.com/gone')?.issues).toEqual([{ severity: 'error', category: 'crawlability' }]);
  });
});

describe('AuditCheckRunner · JavaScript rendering', () => {
  const rendered = (url: string, markup: string, raw: Partial<CrawledPage['rendering'] & object>) =>
    page(url, {
      html: markup,
      rendering: {
        rawWordCount: 400,
        rawLinkCount: 10,
        rawCanonicalUrl: '',
        rawIsNoindex: false,
        consoleErrors: 0,
        firstConsoleError: '',
        failedRequests: 0,
        renderMs: 900,
        error: '',
        ...raw,
      },
    });

  it('flags content, links, canonicals and robots that only JavaScript provides', () => {
    const links = Array.from({ length: 12 }, (_, index) => `<a href="/p${index}">p${index}</a>`).join('');
    const result = crawl([
      page(START),
      rendered('https://example.com/spa', html({ words: 400 }).replace('</body>', `${links}</body>`), { rawWordCount: 20, rawLinkCount: 1 }),
      rendered('https://example.com/canonical', html({ extraHead: '<link rel="canonical" href="https://example.com/other">' }), {}),
      rendered('https://example.com/noindex', html({ extraHead: '<meta name="robots" content="noindex">' }), {}),
      rendered('https://example.com/errors', html(), { consoleErrors: 2, firstConsoleError: 'Uncaught TypeError: x is undefined' }),
      rendered('https://example.com/broken', html(), { error: 'Timeout 20000ms exceeded' }),
    ]);
    expect(urlsFor(result, 'content_needs_javascript')).toEqual(['https://example.com/spa']);
    expect(urlsFor(result, 'links_need_javascript')).toEqual(['https://example.com/spa']);
    expect(urlsFor(result, 'javascript_changes_canonical')).toEqual(['https://example.com/canonical']);
    expect(
      run(result)
        .find((outcome) => outcome.key === 'javascript_changes_robots')
        ?.findings.get('https://example.com/noindex'),
    ).toBe('JavaScript adds noindex');
    expect(
      run(result)
        .find((outcome) => outcome.key === 'javascript_errors')
        ?.findings.get('https://example.com/errors'),
    ).toBe('2 errors in the console, e.g. “Uncaught TypeError: x is undefined”');
    expect(urlsFor(result, 'javascript_render_failed')).toEqual(['https://example.com/broken']);
  });

  it('stays quiet when rendering changes nothing that matters', () => {
    const own = html({ title: 'A different, perfectly reasonable page title', description: 'Its own description', words: 350 });
    expect(keys(crawl([page(START), rendered('https://example.com/same', own, { rawWordCount: 350, rawLinkCount: 0 })]))).toEqual([]);
  });
});
