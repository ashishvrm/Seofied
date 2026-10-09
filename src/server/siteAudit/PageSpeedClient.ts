import 'server-only';
import { z } from 'zod';
import type { FieldMetrics, PageSpeedMeasurement, PageSpeedStrategy, WebVital, WebVitalRating } from '@/domain/siteAudit/coreWebVitals';
import type { Logger } from '@/server/logging';

const ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const TIMEOUT_MS = 70_000;
const MAX_OPPORTUNITIES = 6;

/** Raised when Google refuses because of quota, so the worker stops asking. */
export class PageSpeedQuotaError extends Error {}

const auditSchema = z.object({
  title: z.string().optional(),
  numericValue: z.number().optional(),
  displayValue: z.string().optional(),
  details: z.object({ type: z.string().optional(), overallSavingsMs: z.number().optional() }).partial().optional(),
});

const fieldMetricSchema = z.object({ percentile: z.number(), category: z.string() });

const responseSchema = z.object({
  lighthouseResult: z.object({
    categories: z.object({ performance: z.object({ score: z.number().nullable() }) }),
    audits: z.record(z.string(), auditSchema),
  }),
  loadingExperience: z
    .object({
      overall_category: z.string().optional(),
      metrics: z.record(z.string(), fieldMetricSchema).optional(),
    })
    .optional(),
});

const FIELD_METRICS: Record<string, WebVital> = {
  LARGEST_CONTENTFUL_PAINT_MS: 'lcp',
  INTERACTION_TO_NEXT_PAINT: 'inp',
  CUMULATIVE_LAYOUT_SHIFT_SCORE: 'cls',
  FIRST_CONTENTFUL_PAINT_MS: 'fcp',
  EXPERIMENTAL_TIME_TO_FIRST_BYTE: 'ttfb',
};

const CRUX_RATINGS: Record<string, WebVitalRating> = { FAST: 'good', AVERAGE: 'needs_improvement', SLOW: 'poor' };

/** Google PageSpeed Insights: Lighthouse lab results and real-user Core Web Vitals for one URL. */
export class PageSpeedClient {
  constructor(
    private readonly apiKey: string | null,
    private readonly log: Logger,
  ) {}

  async measure(url: string, strategy: PageSpeedStrategy): Promise<PageSpeedMeasurement> {
    const query = new URLSearchParams({ url, strategy, category: 'performance' });
    if (this.apiKey) query.set('key', this.apiKey);
    const response = await fetch(`${ENDPOINT}?${query.toString()}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.status === 429) throw new PageSpeedQuotaError('PageSpeed Insights quota reached.');
    if (!response.ok) {
      const reason = await response.text().catch(() => '');
      this.log.warn('PageSpeed Insights refused a page', { url, strategy, status: response.status, reason: reason.slice(0, 300) });
      return emptyResult(url, strategy, response.status === 400 ? 'Google couldn’t load this page.' : `PageSpeed returned ${response.status}.`);
    }
    const parsed = responseSchema.safeParse(await response.json());
    if (!parsed.success) return emptyResult(url, strategy, 'PageSpeed returned an unexpected answer.');
    return toResult(url, strategy, parsed.data);
  }
}

function toResult(url: string, strategy: PageSpeedStrategy, data: z.infer<typeof responseSchema>): PageSpeedMeasurement {
  const audits = data.lighthouseResult.audits;
  const numeric = (key: string) => audits[key]?.numericValue;
  const score = data.lighthouseResult.categories.performance.score;
  const opportunities = Object.values(audits)
    .filter((audit) => audit.details?.type === 'opportunity' && (audit.details.overallSavingsMs ?? 0) > 0)
    .sort((first, second) => (second.details?.overallSavingsMs ?? 0) - (first.details?.overallSavingsMs ?? 0))
    .slice(0, MAX_OPPORTUNITIES)
    .map((audit) => ({ title: audit.title ?? '', savingsMs: Math.round(audit.details?.overallSavingsMs ?? 0), displayValue: audit.displayValue ?? '' }));

  const field: FieldMetrics = { metrics: {} };
  const experience = data.loadingExperience;
  if (experience?.overall_category && CRUX_RATINGS[experience.overall_category]) field.overall = CRUX_RATINGS[experience.overall_category];
  for (const [name, metric] of Object.entries(experience?.metrics ?? {})) {
    const vital = FIELD_METRICS[name];
    const rating = CRUX_RATINGS[metric.category];
    if (vital && rating) field.metrics[vital] = { p75: vital === 'cls' ? metric.percentile / 100 : metric.percentile, rating };
  }

  return {
    url,
    strategy,
    performanceScore: score === null ? null : Math.round(score * 100),
    lab: {
      lcp: numeric('largest-contentful-paint'),
      cls: numeric('cumulative-layout-shift'),
      tbt: numeric('total-blocking-time'),
      fcp: numeric('first-contentful-paint'),
      ttfb: numeric('server-response-time'),
      speedIndex: numeric('speed-index'),
    },
    field,
    opportunities,
    error: '',
  };
}

function emptyResult(url: string, strategy: PageSpeedStrategy, error: string): PageSpeedMeasurement {
  return { url, strategy, performanceScore: null, lab: {}, field: { metrics: {} }, opportunities: [], error };
}
