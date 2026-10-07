import { profilePerformanceDataset } from '../../../src/domain/datasets/businessProfileDatasets';
import type { DatasetSample } from './AnalyticsDatasetSeed';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const THOUSAND = 1000;
const thousands = (values: readonly number[]) => values.map((value) => value * THOUSAND);

/** Halcyon Health's profile performance, from the prototype's Business profiles overview. */
export function businessProfileSamples(): DatasetSample[] {
  return [
    {
      definition: profilePerformanceDataset,
      value: {
        kpis: [
          kpi(
            'views',
            'Profile views',
            48_200,
            'compact',
            12,
            'All locations',
            'Times a profile was shown on Search or Maps.',
            [36, 38, 39, 41, 42, 44, 45, 46, 47, 48.2],
          ),
          kpi(
            'calls',
            'Calls',
            3_140,
            'count',
            8,
            'From the call button',
            'Taps on the call button on any profile.',
            [2.6, 2.7, 2.7, 2.8, 2.9, 2.9, 3.0, 3.0, 3.1, 3.14],
          ),
          kpi(
            'directions',
            'Directions',
            1_980,
            'count',
            4,
            'Route requests',
            'Requests for driving or walking directions.',
            [1.7, 1.75, 1.8, 1.82, 1.85, 1.88, 1.9, 1.92, 1.95, 1.98],
          ),
          kpi(
            'websiteClicks',
            'Website clicks',
            6_420,
            'count',
            15,
            'To halcyonhealth.com',
            'Clicks from a profile to the website.',
            [4.6, 4.8, 5.0, 5.2, 5.4, 5.6, 5.8, 6.0, 6.2, 6.42],
          ),
        ],
        months: MONTHS,
        viewsFromSearch: thousands([22, 23, 25, 24, 27, 28, 30, 31, 33, 32, 35, 36]),
        viewsFromMaps: thousands([8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12, 13]),
        actions: { websiteClicks: 6_420, calls: 3_140, directions: 1_980, bookings: 1_210 },
      },
    },
  ];
}

function kpi(
  key: string,
  label: string,
  value: number,
  format: 'compact' | 'count',
  change: number,
  note: string,
  explanation: string,
  trendInThousands: number[],
) {
  return { key, label, value, format, change, changeSuffix: '%', note, explanation, trend: trendInThousands.map((point) => Math.round(point * THOUSAND)) };
}
