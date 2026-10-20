import { describe, expect, it } from 'vitest';
import type { KeywordOpportunity } from '../datasets/opportunityDatasets';
import type { RankedKeyword } from '../datasets/rankingDatasets';
import { estimatedVisits } from './searchClicks';
import type { TrackedKeyword } from './trackedKeyword';
import { trackedKeywordRows } from './trackedKeywordRows';

const tracked = (keyword: string): TrackedKeyword => ({
  id: keyword,
  keyword,
  tags: [],
  location: 'United States',
  device: 'desktop',
  frequency: 'daily',
  createdAt: '2026-10-01T00:00:00Z',
});

const ranked = (overrides: Partial<RankedKeyword>): RankedKeyword => ({
  keyword: 'roof repair',
  position: 4,
  change: 2,
  bestPosition: 3,
  rankingUrl: 'https://a.com/roof',
  monthlyVolume: 1000,
  tag: '',
  weeklyPositions: [9, 7, 4],
  bestCompetitorWeekly: [],
  difficulty: 40,
  serpFeatures: [{ feature: 'featured_snippet', owned: true }] as RankedKeyword['serpFeatures'],
  ...overrides,
});

const researched = (overrides: Partial<KeywordOpportunity>): KeywordOpportunity =>
  ({ keyword: 'roof repair', monthlyVolume: 500, difficulty: 70, position: 12, ...overrides }) as KeywordOpportunity;

describe('trackedKeywordRows', () => {
  it('uses the rank check first', () => {
    const [row] = trackedKeywordRows([tracked('roof repair')], [ranked({})], [researched({})]);
    expect(row).toMatchObject({
      position: 4,
      pastPosition: 9,
      difficulty: 40,
      difficultySource: 'rank data',
      monthlyVolume: 1000,
      estimatedTraffic: estimatedVisits(1000, 4),
      rankingUrl: 'https://a.com/roof',
    });
    expect(row.serpFeatures).toHaveLength(1);
  });

  it('falls back to keyword research and labels it an AI estimate', () => {
    const [row] = trackedKeywordRows([tracked('roof repair')], [], [researched({})]);
    expect(row).toMatchObject({ position: 12, pastPosition: null, difficulty: 70, difficultySource: 'AI estimate', monthlyVolume: 500 });
    expect(row.serpFeatures).toEqual([]);
  });

  it('takes difficulty from research when the rank check has none', () => {
    const [row] = trackedKeywordRows([tracked('roof repair')], [ranked({ difficulty: null })], [researched({})]);
    expect(row).toMatchObject({ difficulty: 70, difficultySource: 'AI estimate' });
  });

  it('is empty until anything is known', () => {
    const [row] = trackedKeywordRows([tracked('new keyword')], [ranked({})], []);
    expect(row).toMatchObject({ position: null, difficulty: null, difficultySource: null, estimatedTraffic: null, rankingUrl: null });
  });

  it('matches keywords regardless of case', () => {
    const [row] = trackedKeywordRows([tracked('Roof Repair')], [ranked({ keyword: 'ROOF REPAIR' })], []);
    expect(row.position).toBe(4);
  });

  it('works out the past position from the 90-day change when there is no history', () => {
    const [row] = trackedKeywordRows([tracked('roof repair')], [ranked({ weeklyPositions: [], position: 4, change: 3 })], []);
    expect(row.pastPosition).toBe(7);
  });

  it('adds Search Console’s average position when the history is synced', () => {
    const dates = ['2026-10-17', '2026-10-18'];
    const history = { dates, keywords: [{ keyword: 'roof repair', device: 'desktop' as const, positions: [6, 5], clicks: [1, 1], impressions: [10, 10] }] };
    expect(trackedKeywordRows([tracked('Roof Repair')], [], [], history)[0].google?.position).toBe(5.5);
    expect(trackedKeywordRows([tracked('roof repair')], [], [])[0].google).toBeNull();
  });
});
