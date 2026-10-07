import { adOverviewDataset, competitorAdsDataset, paidKeywordsDataset } from '../../../src/domain/datasets/adDatasets';
import type { DatasetSample } from './AnalyticsDatasetSeed';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const COMPETITORS = ['carewell.com', 'mendly.com', 'vitapath.org', 'brightlinecare.com'];
const THOUSAND = 1000;

/** Spend series in the prototype are in thousands of dollars. */
const dollars = (thousands: readonly number[]) => thousands.map((value) => value * THOUSAND);

/** Halcyon Health's paid search estimates, from the prototype's Ads screen. */
export function adSamples(): DatasetSample[] {
  return [
    {
      definition: adOverviewDataset,
      value: {
        months: MONTHS,
        spend: [
          { domain: 'carewell.com', isClient: false, monthlySpend: dollars([140, 144, 150, 149, 156, 160, 163, 170, 172, 176, 181, 186]) },
          { domain: 'mendly.com', isClient: false, monthlySpend: dollars([90, 92, 95, 99, 101, 104, 108, 110, 113, 116, 118, 121]) },
          { domain: 'vitapath.org', isClient: false, monthlySpend: dollars([80, 81, 79, 78, 77, 77, 76, 75, 74, 73, 73, 72]) },
          { domain: 'brightlinecare.com', isClient: false, monthlySpend: dollars([24, 25, 26, 27, 28, 28, 29, 30, 31, 32, 32, 33]) },
          { domain: 'halcyonhealth.com', isClient: true, monthlySpend: dollars([61, 62, 62, 63, 64, 64, 65, 66, 66, 67, 68, 68]) },
        ],
        monthlyClicks: { organic: 412_000, paid: 38_000 },
        overlap: { topThreeKeywords: 42, numberOneKeywords: 18, monthlySavings: 18_000 },
      },
    },
    {
      definition: paidKeywordsDataset,
      value: {
        items: [
          keyword('online therapy', 14.2, 74_000, [1, 1, 0, 1], 3, { clientAdvertises: true }),
          keyword('telehealth psychiatrist', 19.8, 22_000, [1, 1, 1, 0], 23, { clientAdvertises: false }),
          keyword('online doctor', 16.4, 90_500, [1, 0, 1, 1], 7, { clientAdvertises: true }),
          keyword('uti treatment online', 13.6, 12_100, [0, 0, 1, 0], 6, { clientAdvertises: true }),
          keyword('halcyon health', 2.1, 33_100, [1, 1, 0, 0], 1, { clientAdvertises: true, isBrand: true }),
          keyword('anxiety therapist near me', 11.9, 40_500, [1, 1, 0, 0], 2, { clientAdvertises: true }),
          keyword('adhd medication online', 21.4, 14_800, [0, 1, 1, 0], null, { clientAdvertises: false }),
        ],
      },
    },
    {
      definition: competitorAdsDataset,
      value: {
        items: [
          {
            domain: 'carewell.com',
            headline: 'Online Therapy — Covered by Most Insurers',
            description: 'Licensed therapists within 48 hours. Check your coverage in 30 seconds.',
            firstSeen: '2026-09-09',
            keyword: 'online therapy',
          },
          {
            domain: 'mendly.com',
            headline: 'See a Psychiatrist Today — From $49',
            description: 'Same-week appointments in all 50 states. Book online in minutes.',
            firstSeen: '2026-08-20',
            keyword: 'telehealth psychiatrist',
          },
          {
            domain: 'vitapath.org',
            headline: 'UTI Treatment Online, $29',
            description: 'Prescription sent to your pharmacy in about an hour.',
            firstSeen: '2026-09-02',
            keyword: 'uti treatment online',
          },
        ],
      },
    },
  ];
}

/** The prototype marks bidders as 1/0 flags in competitor order. */
function keyword(
  text: string,
  costPerClick: number,
  monthlySearches: number,
  bidderFlags: readonly number[],
  organicPosition: number | null,
  { clientAdvertises, isBrand = false }: { clientAdvertises: boolean; isBrand?: boolean },
) {
  return {
    keyword: text,
    costPerClick,
    monthlySearches,
    competitorAdvertisers: COMPETITORS.filter((_, index) => bidderFlags[index] === 1),
    clientAdvertises,
    organicPosition,
    isBrand,
  };
}
