import type { AnalyticsComparison } from '../analytics/analyticsRange';
import type { AnalyticsSource } from '../datasets/analyticsDatasets';
import type { DatasetValue } from '../datasets/DatasetDefinition';
import type { profilePerformanceDataset } from '../datasets/businessProfileDatasets';
import type { FunnelStage } from './funnel';
import { FUNNEL_METRICS, isFunnelMetricKey, type FunnelMetricKey } from './funnelMetrics';

type ProfilePerformance = DatasetValue<typeof profilePerformanceDataset>;

/** The data a funnel can be measured from; anything missing simply isn't available. */
export type FunnelSources = {
  ga4?: AnalyticsSource;
  searchConsole?: AnalyticsSource;
  profilePerformance?: ProfilePerformance;
  /** When each review was posted (ISO timestamps). */
  reviewDates?: readonly string[];
};

/** One metric over the period: its total, the comparison period's total (null when unknown). */
export type MetricReading = {
  current: number;
  previous: number | null;
  /** Business Profile actions are only synced as a latest total, not month by month. */
  isLatestTotal: boolean;
};

const DAY_MS = 86_400_000;
const DAYS_PER_MONTH = 30;

/** Reads every funnel metric for a period (whole months) and its comparison period. */
export class FunnelMetricValues {
  constructor(
    private readonly sources: FunnelSources,
    private readonly months: number,
    private readonly comparison: AnalyticsComparison,
    private readonly now: number = Date.now(),
  ) {}

  /** Metrics that have data for this client. */
  availableKeys(): FunnelMetricKey[] {
    return FUNNEL_METRICS.map((metric) => metric.key).filter((key) => this.read(key) !== null);
  }

  read(key: FunnelMetricKey): MetricReading | null {
    switch (key) {
      case 'searchConsole.impressions':
        return this.fromSeries(this.sources.searchConsole, 'impressions');
      case 'searchConsole.clicks':
        return this.fromSeries(this.sources.searchConsole, 'clicks');
      case 'ga4.users':
        return this.fromSeries(this.sources.ga4, 'users');
      case 'ga4.sessions':
        return this.fromSeries(this.sources.ga4, 'sessions');
      case 'ga4.conversions':
        return this.fromSeries(this.sources.ga4, 'conversions');
      case 'businessProfile.views':
        return this.profileViews();
      case 'businessProfile.websiteClicks':
        return this.profileAction('websiteClicks');
      case 'businessProfile.calls':
        return this.profileAction('calls');
      case 'businessProfile.directions':
        return this.profileAction('directions');
      case 'businessProfile.bookings':
        return this.profileAction('bookings');
      case 'reviews.new':
        return this.newReviews();
    }
  }

  private fromSeries(source: AnalyticsSource | undefined, metricKey: string): MetricReading | null {
    const metric = source?.metrics.find((candidate) => candidate.key === metricKey);
    if (!metric || !metric.values.length) return null;
    const current = sum(metric.values.slice(-this.months));
    const baseline = this.comparison === 'previous_year' ? metric.previousYearValues.slice(-this.months) : metric.values.slice(-this.months * 2, -this.months);
    return { current, previous: baseline.length === Math.min(this.months, metric.values.length) ? sum(baseline) : null, isLatestTotal: false };
  }

  private profileViews(): MetricReading | null {
    const profile = this.sources.profilePerformance;
    if (!profile?.months.length) return null;
    const monthly = profile.viewsFromSearch.map((views, index) => views + (profile.viewsFromMaps[index] ?? 0));
    const baseline = this.comparison === 'previous_period' ? monthly.slice(-this.months * 2, -this.months) : [];
    return { current: sum(monthly.slice(-this.months)), previous: baseline.length === this.months ? sum(baseline) : null, isLatestTotal: false };
  }

  private profileAction(action: keyof ProfilePerformance['actions']): MetricReading | null {
    const profile = this.sources.profilePerformance;
    return profile ? { current: profile.actions[action], previous: null, isLatestTotal: true } : null;
  }

  private newReviews(): MetricReading | null {
    const dates = this.sources.reviewDates;
    if (!dates?.length) return null;
    const span = this.months * DAYS_PER_MONTH * DAY_MS;
    const shift = this.comparison === 'previous_year' ? 365 * DAY_MS : span;
    const times = dates.map((date) => new Date(date).getTime());
    const count = (from: number, to: number) => times.filter((time) => time > from && time <= to).length;
    return { current: count(this.now - span, this.now), previous: count(this.now - span - shift, this.now - shift), isLatestTotal: false };
  }
}

export type StageResult = {
  name: string;
  description: string;
  value: number | null;
  previousValue: number | null;
  /** % change against the comparison period. */
  change: number | null;
  /** This stage as a % of the stage before it. */
  conversionFromPrevious: number | null;
  /** Metrics in the stage with no data for this client. */
  missingMetrics: FunnelMetricKey[];
  usesLatestTotals: boolean;
};

export type FunnelResult = {
  stages: StageResult[];
  /** Last stage as a % of the first. */
  overallConversion: number | null;
  /** The stage-to-stage step that loses the largest share of people. */
  biggestDropIndex: number | null;
};

/** Measures a funnel's stages, conversion between them and change over time. */
export function evaluateFunnel(stages: readonly FunnelStage[], values: FunnelMetricValues): FunnelResult {
  const measured = stages.map((stage) => measureStage(stage, values));
  const results: StageResult[] = measured.map((stage, index) => {
    const before = measured[index - 1];
    return {
      ...stage,
      conversionFromPrevious: before?.value && stage.value !== null ? round((stage.value / before.value) * 100) : null,
    };
  });
  const first = results[0]?.value ?? null;
  const last = results.at(-1)?.value ?? null;
  return {
    stages: results,
    overallConversion: first && last !== null ? round((last / first) * 100) : null,
    biggestDropIndex: biggestDrop(results),
  };
}

function measureStage(stage: FunnelStage, values: FunnelMetricValues): Omit<StageResult, 'conversionFromPrevious'> {
  const readings: { key: FunnelMetricKey; reading: MetricReading | null }[] = stage.metricKeys
    .filter(isFunnelMetricKey)
    .map((key) => ({ key, reading: values.read(key) }));
  const present = readings.flatMap((entry) => (entry.reading ? [entry.reading] : []));
  const value = present.length ? sum(present.map((reading) => reading.current)) : null;
  const previous = present.map((reading) => reading.previous);
  const previousValue = present.length && previous.every((entry) => entry !== null) ? sum(previous.map((entry) => entry ?? 0)) : null;
  return {
    name: stage.name,
    description: stage.description,
    value,
    previousValue,
    change: value !== null && previousValue ? round(((value - previousValue) / previousValue) * 100) : null,
    missingMetrics: readings.filter((entry) => entry.reading === null).map((entry) => entry.key),
    usesLatestTotals: present.some((reading) => reading.isLatestTotal),
  };
}

/** The step with the lowest stage-to-stage conversion. */
function biggestDrop(stages: readonly StageResult[]): number | null {
  let lowestIndex: number | null = null;
  stages.forEach((stage, index) => {
    if (stage.conversionFromPrevious === null) return;
    const lowest = lowestIndex === null ? null : stages[lowestIndex].conversionFromPrevious;
    if (lowest === null || stage.conversionFromPrevious < lowest) lowestIndex = index;
  });
  return lowestIndex;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Two decimals for small rates (0.04%), one for the rest. */
function round(value: number): number {
  return Math.abs(value) < 1 ? Number(value.toFixed(2)) : Number(value.toFixed(1));
}
