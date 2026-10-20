import { describe, expect, it } from 'vitest';
import type { SearchConsoleKeywordHistory } from '../datasets/rankingDatasets';
import { positionsDisagree, searchConsolePosition } from './searchConsolePositions';

const DAYS = 90;
const dates = Array.from({ length: DAYS }, (_, index) => new Date(Date.UTC(2026, 6, 20 + index)).toISOString().slice(0, 10));
const series = (keyword: string, device: 'desktop' | 'mobile' | 'tablet', position: (day: number) => number | null, impressions = 10) => ({
  keyword,
  device,
  positions: dates.map((_, day) => position(day)),
  clicks: dates.map((_, day) => (position(day) === null ? 0 : 1)),
  impressions: dates.map((_, day) => (position(day) === null ? 0 : impressions)),
});

describe('searchConsolePosition', () => {
  it('averages the last week, weighted by impressions, and compares with the week before', () => {
    const history: SearchConsoleKeywordHistory = {
      dates,
      keywords: [
        series('therapy leeds', 'desktop', (day) => (day >= DAYS - 7 ? 4 : 8), 30),
        series('therapy leeds', 'mobile', (day) => (day >= DAYS - 7 ? 8 : 10), 10),
      ],
    };
    const both = searchConsolePosition(history, 'Therapy Leeds', 'both');
    expect(both?.position).toBe(5);
    expect(both?.change).toBe(3.5);
    expect(both?.clicks28d).toBe(56);
    expect(both?.weekly).toHaveLength(12);
    expect(searchConsolePosition(history, 'therapy leeds', 'mobile')?.position).toBe(8);
  });

  it('is null for keywords Search Console has no rows for, and leaves empty weeks empty', () => {
    const history: SearchConsoleKeywordHistory = { dates, keywords: [series('rare', 'desktop', (day) => (day >= DAYS - 3 ? 12 : null))] };
    expect(searchConsolePosition(history, 'other', 'both')).toBeNull();
    const rare = searchConsolePosition(history, 'rare', 'desktop');
    expect(rare).toMatchObject({ position: 12, change: null });
    expect(rare?.weekly.slice(0, 11).every((week) => week === null)).toBe(true);
  });
});

describe('positionsDisagree', () => {
  it('flags gaps of five places or more', () => {
    expect(positionsDisagree(3, 8.2)).toBe(true);
    expect(positionsDisagree(3, 6.9)).toBe(false);
    expect(positionsDisagree(null, 8)).toBe(false);
  });
});
