import { profilePerformanceDataset } from '../../../src/domain/datasets/businessProfileDatasets';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import { SeedIds } from '../SeedContext';
import type { DatasetSample } from './AnalyticsDatasetSeed';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const THOUSAND = 1000;
const thousands = (values: readonly number[]) => values.map((value) => value * THOUSAND);

/** Halcyon Health's profile performance, from the prototype's Business profiles overview. */
export function businessProfileSamples(): DatasetSample[] {
  const kpis = [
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
  ];
  const viewsFromSearch = thousands([22, 23, 25, 24, 27, 28, 30, 31, 33, 32, 35, 36]);
  const viewsFromMaps = thousands([8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12, 13]);
  const actions = { websiteClicks: 6_420, calls: 3_140, directions: 1_980, bookings: 1_210 };
  return [
    {
      definition: profilePerformanceDataset,
      value: { kpis, months: MONTHS, viewsFromSearch, viewsFromMaps, actions, byLocation: locationSlices(kpis, viewsFromSearch, viewsFromMaps, actions) },
    },
  ];
}

/** Each sample location's share of the totals (busier city clinics first), with its own small trend differences. */
const LOCATION_SHARES = [0.38, 0.27, 0.21, 0.14];
const LOCATION_CHANGE_OFFSETS = [4, -3, 6, -9];

function locationSlices(
  kpis: ReturnType<typeof kpi>[],
  viewsFromSearch: number[],
  viewsFromMaps: number[],
  actions: Record<'websiteClicks' | 'calls' | 'directions' | 'bookings', number>,
) {
  const ids = new SeedIds();
  return DEMO_CLIENT_DATA.LOCS.map((_, index) => {
    const share = LOCATION_SHARES[index] ?? 0.1;
    const scale = (value: number) => Math.round(value * share);
    return {
      locationId: ids.locationId(index),
      kpis: kpis.map((entry) => ({
        ...entry,
        value: scale(entry.value),
        change: entry.change + (LOCATION_CHANGE_OFFSETS[index] ?? 0),
        trend: entry.trend.map(scale),
      })),
      viewsFromSearch: viewsFromSearch.map(scale),
      viewsFromMaps: viewsFromMaps.map(scale),
      actions: {
        websiteClicks: scale(actions.websiteClicks),
        calls: scale(actions.calls),
        directions: scale(actions.directions),
        bookings: scale(actions.bookings),
      },
    };
  });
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
