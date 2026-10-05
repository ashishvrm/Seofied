import { z } from 'zod';
import { clientDataset } from './DatasetDefinition';
import { appScreenSchema, chartEventSchema, isoDateSchema, valueFormatSchema } from './datasetSchemas';

/** The analyst summary under the Home headline. */
export const overviewSummaryDataset = clientDataset('overview.summary', z.object({ narrative: z.string() }), 'Seofied analysis');

const recommendationSchema = z.object({
  key: z.string(),
  kind: z.enum(['fix', 'create', 'grow']),
  title: z.string(),
  detail: z.string(),
  impact: z.string(),
  effort: z.string(),
  actionLabel: z.string(),
  targetScreen: appScreenSchema,
  /** Query string that opens the exact item on the target screen, e.g. { issue: "can" }. */
  targetQuery: z.record(z.string(), z.string()).optional(),
});

export type Recommendation = z.infer<typeof recommendationSchema>;

/** "Do next": the highest impact-for-effort actions Seofied recommends. */
export const overviewRecommendationsDataset = clientDataset('overview.recommendations', z.object({ items: z.array(recommendationSchema) }), 'Seofied analysis');

const kpiSchema = z.object({
  key: z.string(),
  label: z.string(),
  value: z.number(),
  format: valueFormatSchema,
  change: z.number(),
  changeSuffix: z.string(),
  note: z.string(),
  explanation: z.string(),
  trend: z.array(z.number()).min(2),
});

export type HeadlineKpi = z.infer<typeof kpiSchema>;

/** The headline numbers on Home, each with a 14-week trend. */
export const overviewKpisDataset = clientDataset(
  'overview.kpis',
  z.object({ items: z.array(kpiSchema) }),
  'Rank tracking, Search Console and AI-answer tracking',
);

/** Monthly visibility for the client and its main competitors, with a three-month forecast. */
export const overviewVisibilityTrendDataset = clientDataset(
  'overview.visibilityTrend',
  z.object({
    months: z.array(z.string()),
    clientValues: z.array(z.number()),
    competitors: z.array(z.object({ domain: z.string(), values: z.array(z.number()) })),
    forecastMonths: z.array(z.string()),
    forecastValues: z.array(z.number()),
    events: z.array(chartEventSchema),
    insight: z.string(),
  }),
  'Rank tracking',
);

const timelineEventSchema = z.object({ date: isoDateSchema, title: z.string(), detail: z.string(), impact: z.enum(['negative', 'positive', 'neutral']) });

export type TimelineEvent = z.infer<typeof timelineEventSchema>;

/** "What changed": events Seofied linked to movement in the client's data. */
export const overviewEventsDataset = clientDataset('overview.events', z.object({ items: z.array(timelineEventSchema) }), 'Seofied analysis');

/** Scores out of 100 per area, for the client, its main competitor and the industry median. */
export const overviewStrengthsDataset = clientDataset(
  'overview.strengths',
  z.object({
    axes: z.array(z.string()),
    client: z.array(z.number()),
    competitor: z.object({ name: z.string(), values: z.array(z.number()) }),
    benchmark: z.object({ name: z.string(), values: z.array(z.number()) }),
  }),
  'Site crawls and competitor benchmarks',
);

/** Where search visits land, by site section. */
export const overviewTrafficBySectionDataset = clientDataset(
  'overview.trafficBySection',
  z.object({ sections: z.array(z.object({ name: z.string(), monthlyVisits: z.number().nonnegative() })) }),
  'Google Analytics 4',
);

const goalSchema = z.object({
  title: z.string(),
  current: z.number(),
  target: z.number(),
  format: valueFormatSchema,
  status: z.enum(['on_track', 'at_risk', 'needs_fixes']),
});

export type Goal = z.infer<typeof goalSchema>;

/** The quarter's goals and progress toward them. */
export const overviewGoalsDataset = clientDataset('overview.goals', z.object({ period: z.string(), items: z.array(goalSchema) }), 'Client goals');
