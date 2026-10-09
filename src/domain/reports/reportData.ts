import { z } from 'zod';
import { CITATION_STATUSES } from '../citations/citations';
import { headlineKpiSchema } from '../datasets/datasetSchemas';

const seriesSchema = z.object({ name: z.string(), values: z.array(z.number()) });

/**
 * Everything a report shows, already cut to its period. The builder assembles it from live data;
 * approving freezes it as the snapshot share links display. Every part is optional: a widget with
 * no data is simply left out.
 */
export const reportDataSchema = z.object({
  periodLabel: z.string(),
  comparisonLabel: z.string().nullable(),
  summary: z.string().optional(),
  nextSteps: z.array(z.string()).optional(),
  kpis: z.array(headlineKpiSchema).optional(),
  visibility: z.object({ labels: z.array(z.string()), series: z.array(seriesSchema) }).optional(),
  rankings: z
    .object({
      movedUp: z.number().int(),
      movedDown: z.number().int(),
      pageOneGain: z.number().int(),
      bands: z.array(z.object({ label: z.string(), count: z.number().int() })),
      topMovers: z.array(z.object({ keyword: z.string(), from: z.number().int(), to: z.number().int() })),
    })
    .optional(),
  aiAnswers: z.object({ shareOfVoice: z.number(), change: z.number(), labels: z.array(z.string()), series: z.array(seriesSchema) }).optional(),
  businessProfile: z.object({ kpis: z.array(headlineKpiSchema) }).optional(),
  reviews: z
    .object({
      averageRating: z.number().nullable(),
      reviewCount: z.number().int(),
      distribution: z.array(z.object({ stars: z.number().int(), share: z.number() })),
    })
    .optional(),
  citations: z.object({ score: z.number(), counts: z.record(z.enum(CITATION_STATUSES), z.number().int()) }).optional(),
  localGrid: z.object({ rows: z.array(z.object({ keyword: z.string(), topThreeShare: z.number() })) }).optional(),
  links: z.object({ kpis: z.array(headlineKpiSchema), labels: z.array(z.string()), newLinks: z.array(z.number()), lostLinks: z.array(z.number()) }).optional(),
  content: z.object({ items: z.array(z.object({ title: z.string(), stage: z.string(), score: z.number().nullable() })) }).optional(),
  siteHealth: z.object({ score: z.number(), labels: z.array(z.string()), scores: z.array(z.number()) }).optional(),
  funnels: z
    .array(
      z.object({
        name: z.string(),
        overallConversion: z.number().nullable(),
        stages: z.array(
          z.object({ name: z.string(), value: z.number().nullable(), conversionFromPrevious: z.number().nullable(), change: z.number().nullable() }),
        ),
      }),
    )
    .optional(),
  searchIntent: z.object({ insight: z.string(), stages: z.array(z.object({ label: z.string(), clicks: z.number(), share: z.number() })) }).optional(),
  ads: z.object({ organicClicks: z.number(), paidClicks: z.number() }).optional(),
  tasks: z.object({ completed: z.array(z.string()) }).optional(),
});

export type ReportData = z.infer<typeof reportDataSchema>;

/** The public share page's answer from the database (see public.shared_report). */
export const sharedReportSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('unavailable') }),
  z.object({ status: z.literal('password_required') }),
  z.object({ status: z.literal('wrong_password') }),
  z.object({
    status: z.literal('ok'),
    title: z.string(),
    clientName: z.string(),
    preparedBy: z.string().nullable(),
    approvedAt: z.string().nullable(),
    snapshot: reportDataSchema,
  }),
]);

export type SharedReport = z.infer<typeof sharedReportSchema>;
