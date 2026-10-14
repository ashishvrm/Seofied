import { describe, expect, it } from 'vitest';
import { buildGa4Dataset, buildSearchConsoleDataset, buildSearchConsoleQueryPages, MonthWindow, priorYearCoverage } from './AnalyticsDatasetBuilder';
import type { GoogleAnalyticsClient, ReportRow, SearchAnalyticsRow, SearchConsoleClient } from './GoogleApiClients';

const window = new MonthWindow(new Date(Date.UTC(2026, 9, 14)));

describe('MonthWindow', () => {
  it('covers the 24 complete months before this one', () => {
    expect(window.startDate).toBe('2024-10-01');
    expect(window.endDate).toBe('2026-09-30');
    expect(window.yearMonthKeys).toHaveLength(24);
    expect(window.yearMonthKeys.at(-1)).toBe('202609');
    expect(window.labels).toEqual(['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']);
  });

  it('compares the last three months with the three before', () => {
    expect(window.breakdownRanges()).toEqual({
      current: { startDate: '2026-07-01', endDate: '2026-09-30' },
      previous: { startDate: '2026-04-01', endDate: '2026-06-30' },
    });
  });

  it('handles January and leap years', () => {
    const january = new MonthWindow(new Date(Date.UTC(2025, 0, 3)));
    expect(january.yearMonthKeys.at(-1)).toBe('202412');
    expect(new MonthWindow(new Date(Date.UTC(2024, 2, 1))).endDate).toBe('2024-02-29');
  });
});

describe('priorYearCoverage', () => {
  const months = (withData: number) => Array.from({ length: 24 }, (_, index) => index >= 24 - withData);

  it('uses the whole prior year when it is all there', () => {
    expect(priorYearCoverage(months(24))).toBe(0);
  });

  it('uses the latest prior-year months Search Console still keeps', () => {
    expect(priorYearCoverage(months(16))).toBe(8);
  });

  it('has nothing to compare for a property under a year old', () => {
    expect(priorYearCoverage(months(10))).toBe(12);
  });

  it('stops at a gap', () => {
    const gappy = months(24);
    gappy[9] = false;
    expect(priorYearCoverage(gappy)).toBe(10);
  });
});

describe('buildGa4Dataset', () => {
  const fakeGa4 = (rowsFor: (dimension: string) => ReportRow[]) =>
    ({ report: async (_: string, request: { dimensions: string[] }) => rowsFor(request.dimensions[0]) }) as unknown as GoogleAnalyticsClient;

  it('builds 12 months of metrics with the prior-year months that exist and ranked breakdowns', async () => {
    const monthly = window.yearMonthKeys.slice(6).map((key, index) => ({ dimensions: [key], metrics: [100 + index, 50, 5, 1000, 0.55] }));
    const source = await buildGa4Dataset(
      fakeGa4((dimension) =>
        dimension === 'yearMonth'
          ? monthly
          : [
              { dimensions: ['Organic Search', 'date_range_0'], metrics: [300, 30] },
              { dimensions: ['Direct', 'date_range_0'], metrics: [500, 10] },
              { dimensions: ['Organic Search', 'date_range_1'], metrics: [200, 20] },
              { dimensions: ['', 'date_range_0'], metrics: [0, 0] },
            ],
      ),
      'properties/1',
      window,
    );
    const sessions = source.metrics.find((metric) => metric.key === 'sessions')!;
    expect(sessions.values).toHaveLength(12);
    expect(sessions.values.at(-1)).toBe(117);
    expect(sessions.previousYearValues).toEqual([100, 101, 102, 103, 104, 105]);
    expect(source.metrics.find((metric) => metric.key === 'engagementRate')?.values.at(-1)).toBe(55);
    const channel = source.breakdowns.find((breakdown) => breakdown.key === 'channel')!;
    expect(channel.rows.map((row) => row.label)).toEqual(['Direct', 'Organic Search', '(not set)']);
    expect(channel.rows[1]).toEqual({ label: 'Organic Search', values: ['300', '30', '10.0%'], change: 50 });
    expect(channel.rows[2].values[2]).toBe('0%');
  });
});

describe('Search Console datasets', () => {
  const day = (date: string, clicks: number, impressions: number, position: number): SearchAnalyticsRow => ({
    keys: [date],
    clicks,
    impressions,
    ctr: impressions ? clicks / impressions : 0,
    position,
  });
  const fakeConsole = (rowsFor: (dimensions: string[]) => SearchAnalyticsRow[]) =>
    ({ query: async (_: string, request: { dimensions: string[] }) => rowsFor(request.dimensions) }) as unknown as SearchConsoleClient;

  it('rolls days into months with impression-weighted positions', async () => {
    const source = await buildSearchConsoleDataset(
      fakeConsole((dimensions) =>
        dimensions[0] === 'date'
          ? [day('2026-09-01', 10, 100, 2), day('2026-09-02', 10, 300, 6), day('2025-09-10', 4, 40, 9)]
          : [{ keys: ['roof repair'], clicks: 3, impressions: 90, ctr: 0.0333, position: 4.26 }],
      ),
      'sc-domain:example.com',
      window,
    );
    const metric = (key: string) => source.metrics.find((entry) => entry.key === key)!;
    expect(metric('clicks').values.at(-1)).toBe(20);
    expect(metric('impressions').values.at(-1)).toBe(400);
    expect(metric('ctr').values.at(-1)).toBe(5);
    expect(metric('position').values.at(-1)).toBe(5);
    expect(metric('position').lowerIsBetter).toBe(true);
    expect(metric('clicks').previousYearValues).toEqual([4]);
    expect(source.breakdowns.find((breakdown) => breakdown.key === 'query')?.rows[0]).toEqual({
      label: 'roof repair',
      values: ['3', '90', '3.3%', '4.3'],
      change: 0,
    });
  });

  it('keeps query × page pairs for cannibalization', async () => {
    const result = await buildSearchConsoleQueryPages(
      fakeConsole(() => [{ keys: ['roof repair', 'https://example.com/roof'], clicks: 5, impressions: 50, ctr: 0.1, position: 3.456 }]),
      'sc-domain:example.com',
      window,
    );
    expect(result).toEqual({
      period: 'Last 3 months',
      rows: [{ query: 'roof repair', page: 'https://example.com/roof', clicks: 5, impressions: 50, position: 3.46 }],
    });
  });
});
