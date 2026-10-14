import { describe, expect, it } from 'vitest';
import type { GoogleAnalyticsClient, ReportRow } from './GoogleApiClients';
import { buildPageInventory } from './PageInventoryBuilder';

type ReportRequest = { dateRanges: { startDate: string; endDate: string }[]; dimensions: string[] };

const fakeClient = (rows: (request: ReportRequest) => ReportRow[]) => {
  const requests: ReportRequest[] = [];
  const client = {
    report: async (_: string, request: ReportRequest) => {
      requests.push(request);
      return rows(request);
    },
  } as unknown as GoogleAnalyticsClient;
  return { client, requests };
};

const today = new Date(Date.UTC(2026, 9, 14));

describe('buildPageInventory', () => {
  it('ranks landing pages by sessions over the last 91 days with their change, section and weekly visits', async () => {
    const { client, requests } = fakeClient((request) => {
      if (request.dimensions.length === 1)
        return [
          { dimensions: ['/therapy/anxiety-care', 'date_range_0'], metrics: [910] },
          { dimensions: ['/therapy/anxiety-care', 'date_range_1'], metrics: [455] },
          { dimensions: ['/', 'date_range_0'], metrics: [182] },
          { dimensions: ['/', 'date_range_1'], metrics: [400] },
          { dimensions: ['(not set)', 'date_range_0'], metrics: [5000] },
        ];
      const isThisYear = request.dateRanges[0].startDate === '2026-07-15';
      return isThisYear
        ? [
            { dimensions: ['/therapy/anxiety-care', '20260715'], metrics: [10] },
            { dimensions: ['/therapy/anxiety-care', '20260721'], metrics: [5] },
            { dimensions: ['/therapy/anxiety-care', '20260722'], metrics: [7] },
            { dimensions: ['/therapy/anxiety-care', '20261013'], metrics: [3] },
          ]
        : [{ dimensions: ['/', '20250716'], metrics: [4] }];
    });

    const inventory = await buildPageInventory(client, 'properties/1', today);

    expect(requests[0].dateRanges).toEqual([
      { startDate: '2026-07-15', endDate: '2026-10-13' },
      { startDate: '2026-04-15', endDate: '2026-07-14' },
    ]);
    expect(inventory.totalPages).toBe(3);
    expect(inventory.weeks).toHaveLength(13);
    expect(inventory.weeks[0]).toBe('Jul 15');
    expect(inventory.items.map((item) => item.path)).toEqual(['/therapy/anxiety-care', '/']);

    const [therapy, home] = inventory.items;
    expect(therapy).toMatchObject({ section: 'Therapy', monthlyVisits: 300, change90d: 100, status: 'healthy', rankingKeywords: 0 });
    expect(therapy.weeklyVisits.slice(0, 2)).toEqual([15, 7]);
    expect(therapy.weeklyVisits.at(-1)).toBe(3);
    expect(home).toMatchObject({ section: 'Home', change90d: -55, status: 'declining' });
    expect(home.lastYearWeeklyVisits[0]).toBe(4);
  });

  it('skips the weekly requests when GA4 has no landing pages', async () => {
    const { client, requests } = fakeClient(() => []);
    const inventory = await buildPageInventory(client, 'properties/1', today);
    expect(inventory.items).toEqual([]);
    expect(requests).toHaveLength(1);
  });
});
