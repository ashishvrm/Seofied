import { rankingChangesDataset, rankingKeywordsDataset, rankingOverviewDataset } from '../../../src/domain/datasets/rankingDatasets';
import { SERP_FEATURES, type SerpFeatureEntry } from '../../../src/domain/rankings/serpFeatures';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import { prototypeTuples } from '../prototype/prototypeTuples';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { seededRandom, trendBetween, weekLabelsEndingToday } from './sampleSeries';

const WEEKS = 13;
const LOCAL_INTENT = /near me|nyc|new york/;

/**
 * Plausible results-page features for a keyword: local searches get a local pack, questions get an
 * AI Overview and People also ask. The client is in a feature it can win from its position.
 */
function sampleSerpFeatures(keyword: string, position: number, index: number): SerpFeatureEntry[] {
  const random = seededRandom(index * 31 + 7);
  const eligible = SERP_FEATURES.filter((feature) => {
    if (feature === 'local_pack') return LOCAL_INTENT.test(keyword);
    if (feature === 'ai_overview' || feature === 'people_also_ask') return random() < 0.75;
    if (feature === 'featured_snippet') return random() < 0.45;
    if (feature === 'shopping' || feature === 'top_stories') return false;
    return random() < 0.3;
  });
  return eligible.map((feature) => ({
    feature,
    owned: feature === 'sitelinks' ? position <= 3 : position <= 5 && random() < 0.55,
  }));
}
const CARE_SITE = 'care.halcyonhealth.com';

type PrototypeChange = [keyword: string, from: number | null, to: number | null, volume: number, topic: string, cause: string, page: string];
type PrototypePeriod = [movedUp: number, movedDown: number, reachedPageOne: number, fellOffPageOne: number, visitsImpact: string];

/** "care.…/psychiatry" → "care.halcyonhealth.com/psychiatry". */
function fullPath(path: string): string {
  return path.replace('care.…', CARE_SITE);
}

/** "+6.8K" → 6800. */
function parseSignedCompact(value: string): number {
  const number = Number.parseFloat(value.replace(/[^\d.-]/g, ''));
  return Math.round(value.toUpperCase().endsWith('K') ? number * 1000 : number);
}

function period([movedUp, movedDown, reachedPageOne, fellOffPageOne, visitsImpact]: PrototypePeriod) {
  return { movedUp, movedDown, reachedPageOne, fellOffPageOne, monthlyVisitsImpact: parseSignedCompact(visitsImpact) };
}

/** Halcyon Health's rank tracking, from the prototype's Rankings screen. */
export function rankingSamples(): DatasetSample[] {
  const weeks = weekLabelsEndingToday(WEEKS);
  const summaries = DEMO_CLIENT_DATA.GL_SUM as unknown as Record<'7 days' | '30 days' | '90 days', PrototypePeriod>;
  return [
    {
      definition: rankingOverviewDataset,
      value: {
        trackedKeywords: 1420,
        location: 'New York',
        checkCadence: 'checked hourly',
        pageOneGain: 62,
        movedUp: 612,
        movedDown: 298,
        narrative: '612 moved up, 298 moved down. Almost every drop traces back to one release on the care site.',
        bands: [
          { label: 'Top 3', count: 248 },
          { label: '4–10', count: 1036 },
          { label: '11–20', count: 690 },
          { label: '21–100', count: 1180 },
        ],
        weeks,
        pageOneWeekly: [1222, 1228, 1231, 1236, 1240, 1248, 1252, 1259, 1270, 1279, 1288, 1266, 1284],
        pageTwoWeekly: [742, 738, 735, 731, 726, 720, 716, 709, 703, 698, 694, 705, 690],
        events: [
          { index: 7, label: 'Therapy refresh' },
          { index: 11, label: 'Care-site release' },
        ],
        trendHeadline: 'Steady climb, one dip on Sep 22.',
        trendNote: 'The dip lines up with the Sep 21 care-site release. Page two is shrinking because keywords are moving up, not dropping out.',
        alert: {
          text: '14 care-site keywords fell 9–12 places after the Sep 21 release. We found the cause.',
          actionLabel: 'Show the fix',
          targetScreen: 'audit',
          targetQuery: { tab: 'issues' },
        },
        movers: {
          up: [
            { keyword: 'online therapy for anxiety', from: 20, to: 14, reason: 'Content refresh Aug 28' },
            { keyword: 'virtual primary care', from: 11, to: 8, reason: 'New FAQ section' },
            { keyword: 'birth control online', from: 6, to: 4, reason: 'Faster page' },
          ],
          down: [
            { keyword: 'is online therapy covered by insurance', from: 19, to: 31, reason: 'Care-site release Sep 21' },
            { keyword: 'telehealth psychiatrist near me', from: 14, to: 23, reason: 'Care-site release Sep 21' },
            { keyword: 'online prescription refill', from: 7, to: 11, reason: 'Care-site release Sep 21' },
          ],
        },
      },
    },
    {
      definition: rankingKeywordsDataset,
      value: {
        weeks,
        items: prototypeTuples.rankings.map(([keyword, position, change, bestPosition, url, monthlyVolume, tag], index) => {
          const competitorNoise = seededRandom(index * 13 + 9);
          return {
            keyword,
            position,
            change,
            bestPosition,
            rankingUrl: fullPath(url),
            monthlyVolume,
            tag,
            difficulty: Math.round(22 + seededRandom(index * 7 + 3)() * 60),
            serpFeatures: sampleSerpFeatures(keyword, position, index),
            weeklyPositions: trendBetween(index * 19 + 4, Math.max(1, position + change), position, WEEKS, 0.3).map((value) => Math.max(1, Math.round(value))),
            bestCompetitorWeekly: Array.from({ length: WEEKS }, () => Math.max(1, Math.round(3 + (competitorNoise() - 0.5) * 3))),
          };
        }),
      },
    },
    {
      definition: rankingChangesDataset,
      value: {
        periods: { '7d': period(summaries['7 days']), '30d': period(summaries['30 days']), '90d': period(summaries['90 days']) },
        topics: (DEMO_CLIENT_DATA.GL_TOP as unknown as [string, number, number][]).map(([name, gained, lost]) => ({ name, gained, lost })),
        topicsHeadline: 'Mental health gained most, insurance lost most.',
        weeks,
        weeklyGained: [38, 41, 44, 40, 47, 52, 49, 58, 61, 55, 63, 44, 67],
        weeklyLost: [29, 31, 27, 33, 30, 28, 31, 26, 24, 29, 22, 61, 25],
        weeklyHeadline: 'One bad week: Sep 22.',
        weeklyNote: '61 keywords dropped the week of Sep 22 — 48 of them are on the care site. Every other week, gains beat losses.',
        events: [{ index: 11, label: 'Care-site release' }],
        items: (DEMO_CLIENT_DATA.GL as unknown as PrototypeChange[]).map(([keyword, from, to, monthlyVolume, topic, cause, page]) => ({
          keyword,
          from,
          to,
          monthlyVolume,
          topic,
          cause,
          page: fullPath(page),
        })),
      },
    },
  ];
}
