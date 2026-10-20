import { describe, expect, it, vi } from 'vitest';
import { searchConsoleKeywordHistoryDataset } from '@/domain/datasets/rankingDatasets';
import type { SearchAnalyticsRequest, SearchAnalyticsRow, SearchConsoleClient } from './GoogleApiClients';
import { buildSearchConsoleKeywordHistory, keywordRegexBatches } from './SearchConsoleKeywordHistoryBuilder';

const TODAY = new Date('2026-10-20T12:00:00Z');

describe('keywordRegexBatches', () => {
  it('builds exact-match expressions, escaping special characters', () => {
    expect(keywordRegexBatches(['therapy leeds', 'c++ (book)'])).toEqual(['^(?:therapy leeds|c\\+\\+ \\(book\\))$']);
  });

  it('splits long lists under Search Console’s length limit', () => {
    const keywords = Array.from({ length: 400 }, (_, index) => `keyword number ${index}`);
    const batches = keywordRegexBatches(keywords);
    expect(batches.length).toBeGreaterThan(1);
    expect(batches.every((batch) => batch.length <= 4_000)).toBe(true);
    expect(batches.join('|').match(/keyword number/g)).toHaveLength(400);
  });
});

describe('buildSearchConsoleKeywordHistory', () => {
  const row = (query: string, date: string, device: string, position: number): SearchAnalyticsRow => ({
    keys: [query, date, device],
    clicks: 2,
    impressions: 40,
    ctr: 0.05,
    position,
  });

  it('fills 90 days per keyword and device from filtered queries', async () => {
    const query = vi.fn(async (_site: string, request: SearchAnalyticsRequest) =>
      request.startRow
        ? []
        : [
            row('therapy leeds', '2026-10-18', 'MOBILE', 4.26),
            row('therapy leeds', '2026-10-17', 'DESKTOP', 6),
            row('therapy leeds', '2025-01-01', 'MOBILE', 1),
            row('x', '2026-10-18', 'TV', 1),
          ],
    );
    const history = await buildSearchConsoleKeywordHistory(
      { query } as unknown as SearchConsoleClient,
      'sc-domain:a.example',
      ['Therapy Leeds', 'therapy leeds '],
      TODAY,
    );

    expect(searchConsoleKeywordHistoryDataset.parse(history)).toEqual(history);
    expect(history.dates).toHaveLength(90);
    expect(history.dates.at(-1)).toBe('2026-10-18');
    expect(history.keywords.map((entry) => `${entry.keyword}/${entry.device}`)).toEqual(['therapy leeds/desktop', 'therapy leeds/mobile']);
    expect(history.keywords[1].positions.at(-1)).toBe(4.3);
    expect(history.keywords[1].positions.filter((position) => position !== null)).toHaveLength(1);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0][1]).toMatchObject({
      dimensions: ['query', 'date', 'device'],
      dimensionFilterGroups: [{ filters: [{ dimension: 'query', operator: 'includingRegex', expression: '^(?:therapy leeds)$' }] }],
    });
  });

  it('pages through large results', async () => {
    const full = Array.from({ length: 25_000 }, () => row('a', '2026-10-18', 'DESKTOP', 3));
    const query = vi.fn(async (_site: string, request: SearchAnalyticsRequest) => (request.startRow === 0 ? full : []));
    await buildSearchConsoleKeywordHistory({ query } as unknown as SearchConsoleClient, 'site', ['a'], TODAY);
    expect(query.mock.calls.map(([, request]) => request.startRow)).toEqual([0, 25_000]);
  });
});
