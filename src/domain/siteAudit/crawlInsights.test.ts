import { describe, expect, it } from 'vitest';
import type { AuditCheckResult } from './siteAudit';
import { auditChanges, crawlInsights, DEEP_PAGE_DEPTH, SLOW_RESPONSE_MS, THIN_CONTENT_WORDS, type CrawledPageStats } from './crawlInsights';

const page = (overrides: Partial<CrawledPageStats> = {}): CrawledPageStats => ({
  url: `https://a.com/${Math.random().toString(36).slice(2)}`,
  statusCode: 200,
  depth: 1,
  isIndexable: true,
  responseMs: 200,
  inlinks: 3,
  wordCount: 900,
  errorCount: 0,
  warningCount: 0,
  ...overrides,
});

const countOf = (buckets: { label: string; count: number }[], label: string) => buckets.find((bucket) => bucket.label === label)?.count;

describe('crawlInsights', () => {
  it('handles an empty crawl', () => {
    const insights = crawlInsights([]);
    expect(insights.total).toBe(0);
    expect(insights.medianResponseMs).toBeNull();
    expect(insights.slowest).toEqual([]);
  });

  it('buckets status codes, including no response', () => {
    const insights = crawlInsights([page(), page({ statusCode: 301 }), page({ statusCode: 404 }), page({ statusCode: 503 }), page({ statusCode: 0 })]);
    expect(insights.statusCodes.map((bucket) => bucket.count)).toEqual([1, 1, 1, 1, 1]);
    expect(insights.total).toBe(5);
  });

  it('treats sitemap-only pages as orphans and counts deep pages', () => {
    const insights = crawlInsights([page({ depth: 0 }), page({ depth: null }), page({ depth: DEEP_PAGE_DEPTH }), page({ depth: DEEP_PAGE_DEPTH + 3 })]);
    expect(insights.orphanCount).toBe(1);
    expect(insights.deepCount).toBe(2);
    expect(countOf(insights.depth, 'Start page')).toBe(1);
    expect(countOf(insights.depth, 'Orphan (sitemap only)')).toBe(1);
  });

  it('flags weakly linked indexable pages but not the start page', () => {
    const insights = crawlInsights([page({ depth: 0, inlinks: 0 }), page({ inlinks: 1 }), page({ inlinks: 1, isIndexable: false })]);
    expect(insights.weaklyLinkedCount).toBe(1);
  });

  it('counts thin indexable HTML pages only', () => {
    const insights = crawlInsights([
      page({ wordCount: THIN_CONTENT_WORDS - 1 }),
      page({ wordCount: THIN_CONTENT_WORDS - 1, isIndexable: false }),
      page({ wordCount: 0 }),
      page({ wordCount: THIN_CONTENT_WORDS }),
    ]);
    expect(insights.thinCount).toBe(1);
    expect(countOf(insights.wordCounts, `Under ${THIN_CONTENT_WORDS} words`)).toBe(2);
  });

  it('lists the slowest OK pages first and computes the median', () => {
    const insights = crawlInsights([
      page({ responseMs: 100 }),
      page({ responseMs: SLOW_RESPONSE_MS + 500 }),
      page({ responseMs: SLOW_RESPONSE_MS + 100 }),
      page({ responseMs: 9_000, statusCode: 500 }),
    ]);
    expect(insights.slowCount).toBe(2);
    expect(insights.slowest.map((entry) => entry.responseMs)).toEqual([SLOW_RESPONSE_MS + 500, SLOW_RESPONSE_MS + 100]);
    expect(insights.medianResponseMs).toBe(SLOW_RESPONSE_MS + 100);
  });

  it('caps the listed pages at five', () => {
    const insights = crawlInsights(Array.from({ length: 8 }, () => page({ depth: null })));
    expect(insights.orphanCount).toBe(8);
    expect(insights.orphans).toHaveLength(5);
  });

  it('splits indexable and not indexable among OK pages', () => {
    const insights = crawlInsights([page(), page({ isIndexable: false }), page({ statusCode: 404, isIndexable: false })]);
    expect(insights.indexable).toBe(1);
    expect(insights.notIndexable).toBe(1);
  });
});

describe('auditChanges', () => {
  const check = (checkKey: string, affectedCount: number): AuditCheckResult =>
    ({ checkKey, affectedCount, severity: 'error', category: 'indexability' }) as unknown as AuditCheckResult;

  it('sorts checks into appeared, cleared, worse and better', () => {
    const changes = auditChanges(
      [check('new', 4), check('worse', 10), check('better', 1), check('same', 5)],
      [check('gone', 7), check('worse', 2), check('better', 9), check('same', 5)],
    );
    expect(changes.appeared).toEqual([expect.objectContaining({ checkKey: 'new', before: 0, after: 4 })]);
    expect(changes.cleared).toEqual([expect.objectContaining({ checkKey: 'gone', before: 7, after: 0 })]);
    expect(changes.worse).toEqual([expect.objectContaining({ checkKey: 'worse', before: 2, after: 10 })]);
    expect(changes.better).toEqual([expect.objectContaining({ checkKey: 'better', before: 9, after: 1 })]);
  });

  it('orders each group by the size of the change', () => {
    const changes = auditChanges([check('small', 1), check('big', 50)], []);
    expect(changes.appeared.map((entry) => entry.checkKey)).toEqual(['big', 'small']);
  });
});
