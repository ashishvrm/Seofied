import { describe, expect, it } from 'vitest';
import { healthScore, categoryScores } from './auditScoring';
import { defaultAuditSettings, matchesUrlPattern, siteAuditSettingsSchema, storedAuditSettingsSchema } from './auditSettings';

describe('matchesUrlPattern', () => {
  it('matches anywhere in the URL, case-insensitively', () => {
    expect(matchesUrlPattern('https://example.com/Blog/post', '/blog/')).toBe(true);
    expect(matchesUrlPattern('https://example.com/shop', '/blog/')).toBe(false);
  });

  it('treats * as any run of characters and everything else literally', () => {
    expect(matchesUrlPattern('https://example.com/blog/2024/post', '/blog/*/post')).toBe(true);
    expect(matchesUrlPattern('https://example.com/blog/post', '/blog/*/post')).toBe(false);
    expect(matchesUrlPattern('https://example.com/a?page=2', '?page=')).toBe(true);
    expect(matchesUrlPattern('https://example.com/a.b', 'a.b')).toBe(true);
    expect(matchesUrlPattern('https://example.com/axb', 'a.b')).toBe(false);
    expect(matchesUrlPattern('https://example.com/', '*')).toBe(true);
    expect(matchesUrlPattern('', 'x')).toBe(false);
  });

  it('stays fast on patterns that would make a regular expression backtrack', () => {
    const url = `https://example.com/${'a'.repeat(5000)}`;
    const startedAt = performance.now();
    expect(matchesUrlPattern(url, `${'*a'.repeat(40)}*b`)).toBe(false);
    expect(performance.now() - startedAt).toBeLessThan(1000);
  });
});

describe('audit settings', () => {
  it('defaults to the client’s domain over HTTPS with robots respected', () => {
    const settings = defaultAuditSettings('example.com');
    expect(settings).toMatchObject({ startUrl: 'https://example.com/', respectRobots: true, schedule: 'manual' });
    expect(siteAuditSettingsSchema.safeParse(settings).success).toBe(true);
    expect(defaultAuditSettings(null).startUrl).toBe('');
  });

  it('rejects unsafe or oversized settings', () => {
    const valid = defaultAuditSettings('example.com');
    expect(siteAuditSettingsSchema.safeParse({ ...valid, startUrl: 'ftp://example.com' }).success).toBe(false);
    expect(siteAuditSettingsSchema.safeParse({ ...valid, maxPages: 50_000 }).success).toBe(false);
    expect(siteAuditSettingsSchema.safeParse({ ...valid, excludePatterns: ['has space'] }).success).toBe(false);
    expect(siteAuditSettingsSchema.safeParse({ ...valid, includePatterns: Array(51).fill('/x') }).success).toBe(false);
  });

  it('reads stored rows into the domain shape', () => {
    const stored = storedAuditSettingsSchema.parse({
      start_url: 'https://example.com/',
      max_pages: 100,
      max_depth: 5,
      crawl_delay_ms: 0,
      user_agent: 'googlebot_smartphone',
      respect_robots: false,
      include_subdomains: true,
      check_external_links: false,
      include_patterns: ['/blog'],
      exclude_patterns: [],
      schedule: 'weekly',
      ignored_checks: ['missing_lang'],
    });
    expect(stored).toMatchObject({
      startUrl: 'https://example.com/',
      userAgent: 'googlebot_smartphone',
      includePatterns: ['/blog'],
      ignoredChecks: ['missing_lang'],
    });
  });
});

describe('healthScore', () => {
  const page = (url: string, ...issues: ['error' | 'warning' | 'notice', 'content' | 'links'][]) => ({
    url,
    issues: issues.map(([severity, category]) => ({ severity, category })),
  });

  it('weights error-free pages 70% and warning-free pages 30%', () => {
    expect(healthScore([page('a'), page('b', ['error', 'content']), page('c', ['warning', 'links']), page('d', ['notice', 'content'])])).toBe(
      Math.round(100 * ((3 / 4) * 0.7 + (3 / 4) * 0.3)),
    );
  });

  it('is 100 for a clean crawl, 0 with no pages, and ignores notices', () => {
    expect(healthScore([page('a'), page('b', ['notice', 'links'])])).toBe(100);
    expect(healthScore([])).toBe(0);
  });

  it('scores each category on its own issues', () => {
    const scores = categoryScores([page('a', ['error', 'content']), page('b')]);
    expect(scores.content).toBe(65);
    expect(scores.links).toBe(100);
  });
});
