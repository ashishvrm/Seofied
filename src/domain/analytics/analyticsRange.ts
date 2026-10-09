import { z } from 'zod';
import type { MetricSeries } from '../datasets/analyticsDatasets';
import { userSetting } from '../settings/SettingDefinition';

export const ANALYTICS_RANGES = ['last_month', 'last_3_months', 'last_6_months', 'year_to_date', 'last_12_months'] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

export const ANALYTICS_RANGE_LABELS: Record<AnalyticsRange, string> = {
  last_month: 'Last month',
  last_3_months: 'Last 3 months',
  last_6_months: 'Last 6 months',
  year_to_date: 'Year to date',
  last_12_months: 'Last 12 months',
};

export const ANALYTICS_COMPARISONS = ['previous_period', 'previous_year'] as const;
export type AnalyticsComparison = (typeof ANALYTICS_COMPARISONS)[number];
export const ANALYTICS_COMPARISON_LABELS: Record<AnalyticsComparison, string> = { previous_period: 'vs previous period', previous_year: 'vs last year' };

/** How many of the latest months a range covers (the data is monthly). */
export function rangeMonthCount(range: AnalyticsRange, today = new Date()): number {
  switch (range) {
    case 'last_month':
      return 1;
    case 'last_3_months':
      return 3;
    case 'last_6_months':
      return 6;
    case 'year_to_date':
      return Math.max(1, today.getMonth());
    case 'last_12_months':
      return 12;
  }
}

const combine = (values: readonly number[], aggregation: MetricSeries['aggregation']) => {
  if (!values.length) return 0;
  const total = values.reduce((sum, value) => sum + value, 0);
  return aggregation === 'sum' ? total : total / values.length;
};

/**
 * A metric's value over the range and its change against the comparison: the months just before
 * (previous period) or the same months a year earlier. Change is in percent, or points for rates.
 */
export function summarizeMetric(metric: MetricSeries, months: number, comparison: AnalyticsComparison): { value: number; change: number | null } {
  const current = metric.values.slice(-months);
  const baseline = comparison === 'previous_year' ? metric.previousYearValues.slice(-months) : metric.values.slice(-months * 2, -months);
  const value = combine(current, metric.aggregation);
  if (baseline.length < current.length) return { value, change: null };
  const previous = combine(baseline, metric.aggregation);
  if (metric.format === 'percent' || metric.format === 'decimal') return { value, change: value - previous };
  return { value, change: previous === 0 ? null : ((value - previous) / previous) * 100 };
}

const analyticsViewSchema = z.object({
  source: z.enum(['ga4', 'searchConsole']),
  metricKey: z.string(),
  breakdownKey: z.string(),
  range: z.enum(ANALYTICS_RANGES),
  comparison: z.enum(ANALYTICS_COMPARISONS),
});

export type AnalyticsView = z.infer<typeof analyticsViewSchema>;

/** The Analytics view each person last saved. */
export const analyticsViewSetting = userSetting('analytics.savedView', analyticsViewSchema, {
  source: 'ga4',
  metricKey: 'sessions',
  breakdownKey: 'channel',
  range: 'last_3_months',
  comparison: 'previous_period',
});

export const DASHBOARD_SECTIONS = ['kpis', 'ga4', 'searchConsole', 'local', 'campaigns', 'events'] as const;
export type DashboardSection = (typeof DASHBOARD_SECTIONS)[number];
export const DASHBOARD_SECTION_LABELS: Record<DashboardSection, string> = {
  kpis: 'Headline numbers',
  ga4: 'Website traffic',
  searchConsole: 'Search clicks & queries',
  local: 'Business Profile, reviews & citations',
  campaigns: 'Active campaigns',
  events: 'Events',
};

/** Which dashboard sections each person sees, and the range they last chose. */
export const dashboardPreferencesSetting = userSetting(
  'dashboard.preferences',
  z.object({ hiddenSections: z.array(z.enum(DASHBOARD_SECTIONS)), range: z.enum(ANALYTICS_RANGES), comparison: z.enum(ANALYTICS_COMPARISONS) }),
  { hiddenSections: [], range: 'last_month', comparison: 'previous_period' },
);
