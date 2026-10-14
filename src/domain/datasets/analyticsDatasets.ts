import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';

const metricFormatSchema = z.enum(['compact', 'currency', 'percent', 'decimal']);

const metricSeriesSchema = z.object({
  key: z.string(),
  label: z.string(),
  format: metricFormatSchema,
  /** Totals (or averages for rates) add up differently across months. */
  aggregation: z.enum(['sum', 'average']),
  /** Lower is better (average position). */
  lowerIsBetter: z.boolean().default(false),
  /** One value per month, oldest first. */
  values: z.array(z.number()),
  /** The same months a year earlier. */
  previousYearValues: z.array(z.number()),
});

export type MetricSeries = z.infer<typeof metricSeriesSchema>;

const breakdownSchema = z.object({
  key: z.string(),
  label: z.string(),
  /** Column headings after the first ("Sessions", "Conversions"…). */
  columns: z.array(z.string()),
  rows: z.array(z.object({ label: z.string(), values: z.array(z.string()), change: z.number() })),
});

export type AnalyticsBreakdown = z.infer<typeof breakdownSchema>;

const analyticsSourceSchema = z.object({
  months: z.array(z.string()),
  metrics: z.array(metricSeriesSchema).min(1),
  breakdowns: z.array(breakdownSchema),
  /** The period the breakdown tables cover ("Last 4 months"); they are synced as one block. */
  breakdownPeriod: z.string().default('Latest sync'),
});

export type AnalyticsSource = z.infer<typeof analyticsSourceSchema>;

/** Monthly Google Analytics 4 metrics and breakdowns, synced from the connected property. */
export const ga4Dataset = clientDataset('analytics.ga4', analyticsSourceSchema, 'Google Analytics 4');

/** Monthly Search Console metrics and breakdowns, synced from the verified properties. */
export const searchConsoleDataset = clientDataset('analytics.searchConsole', analyticsSourceSchema, 'Google Search Console');

const queryPageRowSchema = z.object({
  query: z.string(),
  /** Full URL as Search Console reports it. */
  page: z.string(),
  clicks: z.number().nonnegative(),
  impressions: z.number().nonnegative(),
  position: z.number().nonnegative(),
});

export type QueryPageRow = z.infer<typeof queryPageRowSchema>;

/** Which pages Google shows for which queries (the top query × page pairs): drives keyword cannibalization and page keywords. */
export const searchConsoleQueryPagesDataset = clientDataset(
  'analytics.searchConsoleQueryPages',
  z.object({ period: z.string(), rows: z.array(queryPageRowSchema) }),
  'Google Search Console',
);
