import { describe, expect, it } from 'vitest';
import type { QueryPageRow } from '../datasets/analyticsDatasets';
import { cannibalizationSummary, cannibalizedPaths, findCannibalization } from './cannibalization';

const row = (query: string, page: string, clicks: number, impressions: number, position: number): QueryPageRow => ({
  query,
  page,
  clicks,
  impressions,
  position,
});

describe('findCannibalization', () => {
  it('ignores queries with a single contending page', () => {
    expect(findCannibalization([row('roof repair', 'https://a.com/roof', 50, 500, 3)])).toEqual([]);
  });

  it('ignores queries too small to act on', () => {
    expect(findCannibalization([row('tiny', 'https://a.com/x', 1, 20, 3), row('tiny', 'https://a.com/y', 1, 20, 4)])).toEqual([]);
  });

  it('ignores pages with a sliver of impressions or ranking too deep', () => {
    const found = findCannibalization([
      row('roof repair', 'https://a.com/roof', 80, 900, 2),
      row('roof repair', 'https://a.com/blog', 0, 50, 8),
      row('roof repair', 'https://a.com/deep', 0, 200, 45),
    ]);
    expect(found).toEqual([]);
  });

  it('flags a split on page one as high and keeps the page with most clicks', () => {
    const [found] = findCannibalization([row('Roof Repair', 'https://a.com/blog/roof', 30, 400, 6), row('roof repair', 'https://a.com/roof', 50, 600, 4)]);
    expect(found.query).toBe('roof repair');
    expect(found.severity).toBe('high');
    expect(found.pages[0]).toMatchObject({ path: '/roof', isPrimary: true, clickShare: 63 });
    expect(found.pages[1]).toMatchObject({ path: '/blog/roof', isPrimary: false, clickShare: 38 });
    expect(found.advice).toContain('/roof');
  });

  it('is low when the leader takes most clicks and only one page is near the top', () => {
    const [found] = findCannibalization([row('q', 'https://a.com/main', 90, 600, 3), row('q', 'https://a.com/other', 5, 200, 25)]);
    expect(found.severity).toBe('low');
  });

  it('merges http/https, www and trailing-slash duplicates of one page', () => {
    const found = findCannibalization([
      row('q', 'http://a.com/roof/', 10, 300, 4),
      row('q', 'https://www.a.com/roof', 10, 300, 6),
      row('q', 'https://a.com/other', 10, 300, 5),
    ]);
    expect(found).toHaveLength(1);
    const merged = found[0].pages.find((page) => page.path.startsWith('/roof'));
    expect(merged).toMatchObject({ clicks: 20, impressions: 600, position: 5 });
  });

  it('labels pages on another host with that host', () => {
    const [found] = findCannibalization([row('q', 'https://a.com/x', 50, 400, 3), row('q', 'https://shop.a.com/x', 40, 400, 4)]);
    expect(found.pages.map((page) => page.label)).toEqual(['/x', 'shop.a.com/x']);
  });

  it('orders by severity, then impressions', () => {
    const found = findCannibalization([
      row('low', 'https://a.com/1', 90, 900, 3),
      row('low', 'https://a.com/2', 5, 300, 25),
      row('high', 'https://a.com/3', 20, 100, 4),
      row('high', 'https://a.com/4', 20, 100, 5),
    ]);
    expect(found.map((entry) => entry.query)).toEqual(['high', 'low']);
  });
});

describe('summaries', () => {
  const found = findCannibalization([
    row('a', 'https://a.com/1', 60, 400, 3),
    row('a', 'https://a.com/2', 40, 400, 4),
    row('b', 'https://a.com/1', 30, 300, 5),
    row('b', 'https://a.com/3', 10, 300, 7),
  ]);

  it('counts queries, urgent ones, clicks at stake and distinct pages', () => {
    expect(cannibalizationSummary(found)).toEqual({ queries: 2, urgent: 2, clicksAtStake: 50, pages: 3 });
  });

  it('counts how many queries each path competes in', () => {
    expect(Object.fromEntries(cannibalizedPaths(found))).toEqual({ '/1': 2, '/2': 1, '/3': 1 });
  });
});
