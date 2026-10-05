import { siteHealthAreasDataset, siteHealthCrawlDataset } from '../../../src/domain/datasets/siteHealthDatasets';
import type { DatasetSample } from './AnalyticsDatasetSeed';

const PROTOTYPE_TODAY = new Date(2026, 9, 3);
const WEEK_COUNT = 13;
const weekLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

/** Labels for the 13 weeks ending on the prototype's "today" (Sat Oct 3, 2026). */
function weekLabels(): string[] {
  return Array.from({ length: WEEK_COUNT }, (_, index) => {
    const date = new Date(PROTOTYPE_TODAY);
    date.setDate(date.getDate() - (WEEK_COUNT - 1 - index) * 7);
    return weekLabel.format(date);
  });
}

/** Halcyon Health's last crawl and per-area health, from the prototype's Site health screen. */
export function siteHealthSamples(): DatasetSample[] {
  return [
    {
      definition: siteHealthCrawlDataset,
      value: {
        crawledOn: '2026-10-03',
        pagesCrawled: 48211,
        score: 87,
        targetScore: 94,
        weeks: weekLabels(),
        weeklyScores: [84, 85, 85, 86, 87, 88, 89, 89, 90, 89, 89, 87, 87],
        events: [{ index: 11, label: 'Sep 21 release' }],
        trendInsight: 'Dropped 3 points after the Sep 21 release.',
      },
    },
    {
      definition: siteHealthAreasDataset,
      value: {
        areas: [
          { name: 'Indexing', score: 78, industryMedian: 72 },
          { name: 'Speed', score: 64, industryMedian: 61 },
          { name: 'Security', score: 100, industryMedian: 96 },
          { name: 'Links', score: 82, industryMedian: 70 },
          { name: 'Markup', score: 71, industryMedian: 58 },
          { name: 'International', score: 58, industryMedian: 55 },
          { name: 'Content', score: 88, industryMedian: 74 },
        ],
        insight:
          'You beat the industry median in every area, but International (UK language tags) and Speed are your weakest — both are in your fix list above.',
      },
    },
  ];
}
