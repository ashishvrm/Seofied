import 'server-only';
import type { AnalyticsBreakdown, AnalyticsSource, MetricSeries, QueryPageRow } from '@/domain/datasets/analyticsDatasets';
import { formatCompact } from '@/lib/format/formatters';
import type { GoogleAnalyticsClient, ReportRow, SearchAnalyticsRow, SearchConsoleClient } from './GoogleApiClients';

const MONTHS_SHOWN = 12;
const MONTHS_FETCHED = 24;
const BREAKDOWN_MONTHS = 3;
const BREAKDOWN_ROWS = 10;
const MONTH_LABEL = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });

/** The last 24 complete calendar months (UTC), oldest first. */
export class MonthWindow {
  readonly months: Date[];

  constructor(today: Date) {
    const firstOfThisMonth = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1);
    this.months = Array.from({ length: MONTHS_FETCHED }, (_, index) => {
      const date = new Date(firstOfThisMonth);
      date.setUTCMonth(date.getUTCMonth() - (MONTHS_FETCHED - index));
      return date;
    });
  }

  get startDate(): string {
    return isoDate(this.months[0]);
  }

  /** The last day of the last complete month. */
  get endDate(): string {
    return isoDate(new Date(Date.UTC(this.months.at(-1)?.getUTCFullYear() ?? 0, (this.months.at(-1)?.getUTCMonth() ?? 0) + 1, 0)));
  }

  /** The start of the breakdown period, and the comparison period before it. */
  breakdownRanges(): { current: { startDate: string; endDate: string }; previous: { startDate: string; endDate: string } } {
    const currentStart = this.months[MONTHS_FETCHED - BREAKDOWN_MONTHS];
    const previousStart = this.months[MONTHS_FETCHED - BREAKDOWN_MONTHS * 2];
    const previousEnd = new Date(currentStart.getTime() - 86_400_000);
    return {
      current: { startDate: isoDate(currentStart), endDate: this.endDate },
      previous: { startDate: isoDate(previousStart), endDate: isoDate(previousEnd) },
    };
  }

  get labels(): string[] {
    return this.months.slice(-MONTHS_SHOWN).map((month) => MONTH_LABEL.format(month));
  }

  /** "202409" style keys (GA4's yearMonth) for every fetched month. */
  get yearMonthKeys(): string[] {
    return this.months.map((month) => `${month.getUTCFullYear()}${String(month.getUTCMonth() + 1).padStart(2, '0')}`);
  }
}

/** Builds the GA4 dataset the Dashboard and Analytics screens read, from the Data API. */
export async function buildGa4Dataset(client: GoogleAnalyticsClient, propertyId: string, window: MonthWindow): Promise<AnalyticsSource> {
  const monthly = await client.report(propertyId, {
    dateRanges: [{ startDate: window.startDate, endDate: window.endDate }],
    dimensions: ['yearMonth'],
    metrics: ['sessions', 'totalUsers', 'keyEvents', 'totalRevenue', 'engagementRate'],
  });
  const byMonth = new Map(monthly.map((row) => [row.dimensions[0], row.metrics]));
  const column = (index: number, scale = 1) => window.yearMonthKeys.map((key) => round((byMonth.get(key)?.[index] ?? 0) * scale));
  const priorYearStart = priorYearCoverage(window.yearMonthKeys.map((key) => (byMonth.get(key)?.[0] ?? 0) > 0));

  const series = (key: string, label: string, format: MetricSeries['format'], aggregation: MetricSeries['aggregation'], values: number[]): MetricSeries => ({
    key,
    label,
    format,
    aggregation,
    lowerIsBetter: false,
    values: values.slice(-MONTHS_SHOWN),
    previousYearValues: values.slice(priorYearStart, MONTHS_SHOWN),
  });

  const ranges = window.breakdownRanges();
  const breakdownSpecs = [
    { key: 'channel', label: 'Channel', dimension: 'sessionDefaultChannelGroup' },
    { key: 'landing_page', label: 'Landing page', dimension: 'landingPage' },
    { key: 'device', label: 'Device', dimension: 'deviceCategory' },
    { key: 'country', label: 'Country', dimension: 'country' },
  ];
  const breakdowns = await Promise.all(
    breakdownSpecs.map(async (spec) => {
      const rows = await client.report(propertyId, {
        dateRanges: [ranges.current, ranges.previous],
        dimensions: [spec.dimension],
        metrics: ['sessions', 'keyEvents'],
        limit: 200,
      });
      return ga4Breakdown(spec.key, spec.label, rows);
    }),
  );

  return {
    months: window.labels,
    metrics: [
      series('sessions', 'Sessions', 'compact', 'sum', column(0)),
      series('users', 'Users', 'compact', 'sum', column(1)),
      series('conversions', 'Conversions', 'compact', 'sum', column(2)),
      series('revenue', 'Revenue', 'currency', 'sum', column(3)),
      series('engagementRate', 'Engagement rate', 'percent', 'average', column(4, 100)),
    ],
    breakdowns,
    breakdownPeriod: `Last ${BREAKDOWN_MONTHS} months`,
  };
}

/** Rows carry a trailing date-range dimension ("date_range_0" = current period). */
function ga4Breakdown(key: string, label: string, rows: readonly ReportRow[]): AnalyticsBreakdown {
  const current = new Map<string, number[]>();
  const previous = new Map<string, number[]>();
  for (const row of rows) {
    const target = row.dimensions.at(-1) === 'date_range_1' ? previous : current;
    target.set(row.dimensions[0] || '(not set)', row.metrics);
  }
  const top = [...current.entries()].sort((first, second) => second[1][0] - first[1][0]).slice(0, BREAKDOWN_ROWS);
  return {
    key,
    label,
    columns: ['Sessions', 'Conversions', 'Conversion rate'],
    rows: top.map(([name, [sessions, conversions]]) => {
      const before = previous.get(name)?.[0] ?? 0;
      return {
        label: name,
        values: [formatCompact(sessions), formatCompact(conversions), sessions ? `${((conversions / sessions) * 100).toFixed(1)}%` : '0%'],
        change: before ? Math.round(((sessions - before) / before) * 100) : 0,
      };
    }),
  };
}

/** Builds the Search Console dataset from Search Analytics (Google keeps 16 months). */
export async function buildSearchConsoleDataset(client: SearchConsoleClient, siteUrl: string, window: MonthWindow): Promise<AnalyticsSource> {
  const daily = await client.query(siteUrl, { startDate: window.startDate, endDate: window.endDate, dimensions: ['date'], rowLimit: 25_000 });
  const monthly = new Map<string, { clicks: number; impressions: number; positionWeight: number }>();
  for (const row of daily) {
    const key = (row.keys[0] ?? '').slice(0, 7).replace('-', '');
    const total = monthly.get(key) ?? { clicks: 0, impressions: 0, positionWeight: 0 };
    monthly.set(key, {
      clicks: total.clicks + row.clicks,
      impressions: total.impressions + row.impressions,
      positionWeight: total.positionWeight + row.position * row.impressions,
    });
  }
  const months = window.yearMonthKeys.map((key) => monthly.get(key) ?? { clicks: 0, impressions: 0, positionWeight: 0 });
  const priorYearStart = priorYearCoverage(months.map((month) => month.impressions > 0));
  const series = (
    key: string,
    label: string,
    format: MetricSeries['format'],
    aggregation: MetricSeries['aggregation'],
    values: number[],
    lowerIsBetter = false,
  ): MetricSeries => ({
    key,
    label,
    format,
    aggregation,
    lowerIsBetter,
    values: values.slice(-MONTHS_SHOWN),
    previousYearValues: values.slice(priorYearStart, MONTHS_SHOWN),
  });

  const range = window.breakdownRanges().current;
  const breakdownSpecs = [
    { key: 'query', label: 'Query', dimension: 'query' },
    { key: 'page', label: 'Page', dimension: 'page' },
    { key: 'device', label: 'Device', dimension: 'device' },
    { key: 'country', label: 'Country', dimension: 'country' },
  ];
  const breakdowns = await Promise.all(
    breakdownSpecs.map(async (spec) => {
      const rows = await client.query(siteUrl, { ...range, dimensions: [spec.dimension], rowLimit: spec.key === 'query' ? 100 : BREAKDOWN_ROWS });
      return searchBreakdown(spec.key, spec.label, rows);
    }),
  );

  return {
    months: window.labels,
    metrics: [
      series(
        'clicks',
        'Clicks',
        'compact',
        'sum',
        months.map((month) => month.clicks),
      ),
      series(
        'impressions',
        'Impressions',
        'compact',
        'sum',
        months.map((month) => month.impressions),
      ),
      series(
        'ctr',
        'Click-through rate',
        'percent',
        'average',
        months.map((month) => (month.impressions ? round((month.clicks / month.impressions) * 100) : 0)),
      ),
      series(
        'position',
        'Average position',
        'decimal',
        'average',
        months.map((month) => (month.impressions ? round(month.positionWeight / month.impressions) : 0)),
        true,
      ),
    ],
    breakdowns,
    breakdownPeriod: `Last ${BREAKDOWN_MONTHS} months`,
  };
}

/** The top query × page pairs for the breakdown period (cannibalization, page keywords). */
export async function buildSearchConsoleQueryPages(
  client: SearchConsoleClient,
  siteUrl: string,
  window: MonthWindow,
): Promise<{ period: string; rows: QueryPageRow[] }> {
  const rows = await client.query(siteUrl, { ...window.breakdownRanges().current, dimensions: ['query', 'page'], rowLimit: 5_000 });
  return {
    period: `Last ${BREAKDOWN_MONTHS} months`,
    rows: rows.map((row) => ({
      query: row.keys[0] ?? '',
      page: row.keys[1] ?? '',
      clicks: row.clicks,
      impressions: row.impressions,
      position: round(row.position),
    })),
  };
}

function searchBreakdown(key: string, label: string, rows: readonly SearchAnalyticsRow[]): AnalyticsBreakdown {
  return {
    key,
    label,
    columns: ['Clicks', 'Impressions', 'CTR', 'Position'],
    rows: [...rows]
      .sort((first, second) => second.clicks - first.clicks)
      .map((row) => ({
        label: row.keys[0] ?? '',
        values: [formatCompact(row.clicks), formatCompact(row.impressions), `${(row.ctr * 100).toFixed(1)}%`, row.position.toFixed(1)],
        change: 0,
      })),
  };
}

/**
 * Where the usable prior-year months start: the latest unbroken run of months with data in the
 * year before the shown one. Search Console keeps 16 months, so only the latest four prior-year
 * months exist — enough to compare "last month" or "last 3 months" with the year before. Comparisons
 * read these values from the end, so a shorter list stays aligned with the shown months.
 */
export function priorYearCoverage(hasData: readonly boolean[]): number {
  let start = MONTHS_SHOWN;
  while (start > 0 && hasData[start - 1]) start -= 1;
  return start;
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
