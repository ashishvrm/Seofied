import { describe, expect, it } from 'vitest';
import { CRAWLERS, findCrawler, hostBelongsTo, identifyVisitor } from './crawlers';
import { compareLogWithAudit, normalizePath } from './logCoverage';
import type { LogEntry, ParsedLine } from './LogLineParser';
import { LogSummaryBuilder, sectionOf, type Verification } from './LogSummaryBuilder';
import { logSummarySchema } from './logSummary';

const GOOGLEBOT_MOBILE = 'Mozilla/5.0 (Linux; Android 6.0.1) Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const GOOGLEBOT_DESKTOP = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const HUMAN = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';

const line = (overrides: Partial<LogEntry>): ParsedLine => ({
  format: 'combined',
  entry: { ip: '1.1.1.1', time: new Date('2026-10-10T10:00:00Z'), method: 'GET', path: '/', hasQuery: false, status: 200, userAgent: HUMAN, ...overrides },
});

function build(lines: [ParsedLine, Verification?][]) {
  const builder = new LogSummaryBuilder();
  for (const [parsed, verification] of lines) builder.add(parsed, identifyVisitor(parsed.entry.userAgent), verification);
  return builder.build();
}

describe('identifyVisitor', () => {
  it('tells crawlers, other bots and people apart', () => {
    expect(identifyVisitor(GOOGLEBOT_MOBILE)).toMatchObject({ kind: 'crawler', crawler: { key: 'googlebot' } });
    expect(identifyVisitor('Mozilla/5.0 (compatible; Google-InspectionTool/1.0)')).toMatchObject({ crawler: { key: 'google_other' } });
    expect(identifyVisitor('Mozilla/5.0 AppleWebKit/537.36; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot')).toMatchObject({
      crawler: { key: 'oai_searchbot' },
    });
    expect(identifyVisitor('Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)')).toMatchObject({ crawler: { group: 'ai' } });
    expect(identifyVisitor('Mozilla/5.0 (compatible; AhrefsBot/7.0)')).toMatchObject({ crawler: { group: 'seo' } });
    expect(identifyVisitor('python-requests/2.32')).toEqual({ kind: 'other_bot' });
    expect(identifyVisitor('')).toEqual({ kind: 'other_bot' });
    expect(identifyVisitor(HUMAN)).toEqual({ kind: 'human' });
  });

  it('has unique keys', () => {
    expect(new Set(CRAWLERS.map((crawler) => crawler.key)).size).toBe(CRAWLERS.length);
  });

  it('matches verification domains by suffix only', () => {
    const googlebot = findCrawler('googlebot')!;
    expect(hostBelongsTo(googlebot, 'crawl-66-249-66-1.googlebot.com.')).toBe(true);
    expect(hostBelongsTo(googlebot, 'rate-limited-proxy-66-249-90-1.google.com')).toBe(true);
    expect(hostBelongsTo(googlebot, 'googlebot.com.evil.example')).toBe(false);
    expect(hostBelongsTo(googlebot, 'evilgooglebot.com')).toBe(false);
  });
});

describe('LogSummaryBuilder', () => {
  it('summarizes crawlers, keeping impostors out of the real figures', () => {
    const { summary, periodStart, periodEnd } = build([
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/blog/a' }), 'verified'],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/blog/a', status: 404, time: new Date('2026-10-11T09:00:00Z') }), 'verified'],
      [line({ userAgent: GOOGLEBOT_DESKTOP, path: '/shop?sort=price', hasQuery: true, status: 301 }), 'unchecked'],
      [line({ userAgent: GOOGLEBOT_DESKTOP, path: '/wp-login.php' }), 'fake'],
      [line({ userAgent: 'GPTBot/1.2', path: '/blog/a' })],
      [line({ userAgent: 'ChatGPT-User/1.0', path: '/blog/a' })],
      [line({ userAgent: HUMAN })],
      [line({ userAgent: 'curl/8.1' })],
    ]);

    expect(logSummarySchema.parse(summary)).toEqual(summary);
    expect(summary.totals).toEqual({ requests: 8, humans: 1, otherBots: 1, crawlers: 5, impostors: 1 });
    const googlebot = summary.crawlers.find((crawler) => crawler.key === 'googlebot');
    expect(googlebot).toMatchObject({
      hits: 3,
      verifiedHits: 2,
      fakeHits: 1,
      uniquePaths: 2,
      canVerify: true,
      statuses: { success: 1, redirect: 1, clientError: 1, serverError: 0 },
    });
    expect(summary.googlebot.smartphoneHits).toBe(2);
    expect(summary.googlebot.budget).toEqual({ total: 3, parameterUrls: 1, redirects: 1, errors: 1, assets: 0 });
    expect(summary.googlebot.daily).toEqual([
      { date: '2026-10-10', hits: 2, errors: 0, redirects: 1 },
      { date: '2026-10-11', hits: 1, errors: 1, redirects: 0 },
    ]);
    expect(summary.googlebot.paths[0]).toEqual({ path: '/blog/a', hits: 2, status: 404, lastSeen: '2026-10-11T09:00:00.000Z' });
    expect(summary.googlebot.errorPaths.map((path) => path.path)).toEqual(['/blog/a']);
    expect(summary.googlebot.sections).toEqual([
      { section: '/blog/', hits: 2, paths: 1 },
      { section: '/', hits: 1, paths: 1 },
    ]);
    expect(summary.ai.paths).toEqual([{ path: '/blog/a', hits: 2, crawlers: ['ChatGPT-User', 'GPTBot'] }]);
    expect(periodStart).toEqual(new Date('2026-10-10T10:00:00Z'));
    expect(periodEnd).toEqual(new Date('2026-10-11T09:00:00Z'));
  });

  it('keeps no addresses or query strings', () => {
    const { summary } = build([[line({ userAgent: GOOGLEBOT_MOBILE, ip: '203.0.113.77', path: '/x', hasQuery: true })]]);
    expect(JSON.stringify(summary)).not.toContain('203.0.113.77');
  });

  it('caps the stored path list so the summary stays small', () => {
    const lines: [ParsedLine][] = Array.from({ length: 4_000 }, (_, index) => [line({ userAgent: GOOGLEBOT_MOBILE, path: `/p/${index}/${'x'.repeat(250)}` })]);
    const { summary } = build(lines);
    expect(summary.googlebot.paths.length).toBeLessThan(4_000);
    expect(summary.googlebot.pathsTruncated).toBe(true);
    expect(JSON.stringify(summary).length).toBeLessThan(800_000);
  });

  it('groups paths by top-level folder', () => {
    expect(sectionOf('/blog/2026/post')).toBe('/blog/');
    expect(sectionOf('/about')).toBe('/');
    expect(sectionOf('/')).toBe('/');
  });
});

describe('compareLogWithAudit', () => {
  const stats = (url: string, overrides: { statusCode?: number; isIndexable?: boolean; inlinks?: number } = {}) => ({
    url,
    statusCode: 200,
    depth: 1,
    isIndexable: true,
    responseMs: 100,
    inlinks: 1,
    wordCount: 500,
    errorCount: 0,
    warningCount: 0,
    ...overrides,
  });

  it('finds pages Google skips, pages it finds without links, and wasted requests', () => {
    const { summary } = build([
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/' })],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/about/' })],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/old-campaign' })],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/robots.txt' })],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/tag/x' })],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/tag/x' })],
      [line({ userAgent: GOOGLEBOT_MOBILE, path: '/moved', status: 301 })],
    ]);
    const coverage = compareLogWithAudit(summary, [
      stats('https://example.com/'),
      stats('https://example.com/about'),
      stats('https://example.com/services', { inlinks: 9 }),
      stats('https://example.com/contact', { inlinks: 2 }),
      stats('https://example.com/tag/x', { isIndexable: false }),
      stats('https://example.com/moved', { statusCode: 301 }),
    ]);
    expect(coverage.indexablePages).toBe(4);
    expect(coverage.crawledIndexablePages).toBe(2);
    expect(coverage.notCrawled.pages).toEqual([
      { path: '/services', inlinks: 9 },
      { path: '/contact', inlinks: 2 },
    ]);
    expect(coverage.notLinked.paths.map((path) => path.path)).toEqual(['/old-campaign']);
    expect(coverage.wasted).toEqual({
      hits: 3,
      paths: [
        { path: '/tag/x', hits: 2, reason: 'noindex' },
        { path: '/moved', hits: 1, reason: 'redirect' },
      ],
    });
  });

  it('treats trailing slashes and encoding as the same page', () => {
    expect(normalizePath('/caf%C3%A9/')).toBe('/café');
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('/%E0%A4%A')).toBe('/%E0%A4%A');
  });
});
