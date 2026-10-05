import { pageInventoryDataset, type PageStatus } from '../../../src/domain/datasets/pageDatasets';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';
import { randomWalk, trendBetween, weekLabelsEndingToday } from './sampleSeries';

const WEEKS = 13;
const WEEKS_PER_MONTH = 4.3;
const STATUS: Record<string, PageStatus> = { Healthy: 'healthy', Declining: 'declining', Decaying: 'decaying', Issue: 'issue' };

/** The keyword each sample page ranks best for (the prototype only had counts). */
const TOP_KEYWORDS: Record<string, string> = {
  '/therapy/anxiety': 'online therapy for anxiety',
  '/conditions/uti': 'uti treatment online',
  '/primary-care': 'virtual primary care',
  '/prescriptions/refill': 'online prescription refill',
  'care.halcyonhealth.com/psychiatry': 'telehealth psychiatrist near me',
  '/womens-health/birth-control': 'birth control online',
  '/app': 'halcyon health app',
  '/blog/sleep-anxiety': 'sleep anxiety tips',
};

type PrototypePage = [path: string, section: string, monthlyVisits: number, change90d: number, keywords: number, status: string, aiCitations: number];

/** Halcyon Health's top pages, from the prototype's Pages screen. */
export function pageSamples(): DatasetSample[] {
  const pages = DEMO_CLIENT_DATA.PAGES as unknown as PrototypePage[];
  return [
    {
      definition: pageInventoryDataset,
      value: {
        totalPages: 48211,
        siteCount: 3,
        weeks: weekLabelsEndingToday(WEEKS),
        items: pages.map(([prototypePath, section, monthlyVisits, change90d, rankingKeywords, status, aiCitations], index) => {
          const path = prototypePath.replace('care.…', 'care.halcyonhealth.com');
          const startingMonthly = monthlyVisits / (1 + change90d / 100);
          return {
            path,
            section,
            monthlyVisits,
            change90d,
            rankingKeywords,
            topKeyword: TOP_KEYWORDS[path] ?? section.toLowerCase(),
            aiCitations,
            status: STATUS[status],
            ...(status === 'Issue' ? { issueKey: 'can' } : {}),
            weeklyVisits: trendBetween(index * 7 + 2, startingMonthly / WEEKS_PER_MONTH, monthlyVisits / WEEKS_PER_MONTH, WEEKS, 0.25).map(Math.round),
            lastYearWeeklyVisits: randomWalk(index * 7 + 9, WEEKS, startingMonthly / 4.6, 0, startingMonthly / 45).map(Math.round),
          };
        }),
      },
    },
  ];
}
