import { ga4Dataset, searchConsoleDataset } from '../../../src/domain/datasets/analyticsDatasets';
import { DEMO_CLIENT_DATA } from '../prototype/prototypeSampleData';
import type { DatasetSample } from './AnalyticsDatasetSeed';

const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const THOUSAND = 1000;

/** The prototype's monthly sessions and clicks (in thousands), this year and the same months last year. */
const SESSIONS = [38, 40, 39, 42, 44, 43, 46, 47, 45, 49, 44, 48];
const SESSIONS_LAST_YEAR = [35, 36, 36, 37, 39, 38, 40, 41, 40, 42, 41, 42];
const CLICKS = [10.2, 10.8, 11.1, 11.6, 12.0, 12.3, 12.9, 13.1, 12.4, 13.5, 11.8, 13.9];
const CLICKS_LAST_YEAR = [9.6, 9.9, 10.1, 10.4, 10.8, 11.0, 11.2, 11.5, 11.4, 11.8, 12.0, 12.1];

const scale = (values: readonly number[], factor: number) => values.map((value) => Math.round(value * factor));
const drift = (base: number, step: number) => MONTHS.map((_, index) => Number((base + step * index).toFixed(1)));

/** "▲ 9%" → 9, "▼ 4%" → -4. */
function parseChange(label: string): number {
  const amount = Number(label.replace(/[^\d.]/g, ''));
  return label.includes('▼') ? -amount : amount;
}

type BreakdownTable = Record<string, (string | number)[][]>;

function breakdowns(tables: BreakdownTable, columns: string[], changeColumn: number | null) {
  return Object.entries(tables).map(([label, rows]) => ({
    key: label.toLowerCase().replace(/\s+/g, '_'),
    label,
    columns,
    rows: rows.map((row) => ({
      label: String(row[0]),
      values: row.slice(1, changeColumn ?? row.length).map(String),
      change: changeColumn === null ? 0 : parseChange(String(row[changeColumn])),
    })),
  }));
}

/** Halcyon Health's GA4 and Search Console data, from the prototype's Dashboard and Analytics screens. */
export function analyticsSamples(): DatasetSample[] {
  const { AN_B } = DEMO_CLIENT_DATA;
  const sessions = scale(SESSIONS, THOUSAND);
  const sessionsLastYear = scale(SESSIONS_LAST_YEAR, THOUSAND);
  const conversions = scale(sessions, 0.0205);
  const conversionsLastYear = scale(sessionsLastYear, 0.019);
  const clicks = scale(CLICKS, THOUSAND);
  const clicksLastYear = scale(CLICKS_LAST_YEAR, THOUSAND);
  return [
    {
      definition: ga4Dataset,
      value: {
        months: MONTHS,
        metrics: [
          { key: 'sessions', label: 'Sessions', format: 'compact', aggregation: 'sum', values: sessions, previousYearValues: sessionsLastYear },
          {
            key: 'users',
            label: 'Users',
            format: 'compact',
            aggregation: 'sum',
            values: scale(sessions, 0.74),
            previousYearValues: scale(sessionsLastYear, 0.75),
          },
          { key: 'conversions', label: 'Conversions', format: 'compact', aggregation: 'sum', values: conversions, previousYearValues: conversionsLastYear },
          {
            key: 'revenue',
            label: 'Revenue',
            format: 'currency',
            aggregation: 'sum',
            values: scale(conversions, 108),
            previousYearValues: scale(conversionsLastYear, 104),
          },
          {
            key: 'engagementRate',
            label: 'Engagement rate',
            format: 'percent',
            aggregation: 'average',
            values: drift(57.8, 0.3),
            previousYearValues: drift(55.2, 0.2),
          },
        ],
        breakdowns: breakdowns(AN_B.ga4, ['Sessions', 'Conversions', 'Conversion rate'], 4),
        breakdownPeriod: 'Last 4 months',
      },
    },
    {
      definition: searchConsoleDataset,
      value: {
        months: MONTHS,
        metrics: [
          { key: 'clicks', label: 'Clicks', format: 'compact', aggregation: 'sum', values: clicks, previousYearValues: clicksLastYear },
          {
            key: 'impressions',
            label: 'Impressions',
            format: 'compact',
            aggregation: 'sum',
            values: scale(clicks, 41.5),
            previousYearValues: scale(clicksLastYear, 39),
          },
          {
            key: 'ctr',
            label: 'Click-through rate',
            format: 'percent',
            aggregation: 'average',
            values: drift(2.2, 0.02),
            previousYearValues: drift(2.1, 0.01),
          },
          {
            key: 'position',
            label: 'Average position',
            format: 'decimal',
            aggregation: 'average',
            lowerIsBetter: true,
            values: drift(19.6, -0.2),
            previousYearValues: drift(21.4, -0.15),
          },
        ],
        breakdowns: breakdowns(AN_B.gsc, ['Clicks', 'Impressions', 'CTR', 'Position'], null),
        breakdownPeriod: 'Last 4 months',
      },
    },
  ];
}
