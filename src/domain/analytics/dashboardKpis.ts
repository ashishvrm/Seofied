import type { AnalyticsSource } from '../datasets/analyticsDatasets';
import type { HeadlineKpi } from '../datasets/datasetSchemas';
import { rangeMonthCount, summarizeMetric, type AnalyticsComparison, type AnalyticsRange } from './analyticsRange';

const FORMAT_FOR_KPI = { compact: 'compact', currency: 'currency', percent: 'percent', decimal: 'decimal' } as const;

/** Headline tiles for chosen metrics of a source, summarised over the range against the comparison. */
export function sourceKpis(
  source: AnalyticsSource,
  metricKeys: readonly string[],
  range: AnalyticsRange,
  comparison: AnalyticsComparison,
  sourceName: string,
): HeadlineKpi[] {
  const months = rangeMonthCount(range);
  return metricKeys.flatMap((key) => {
    const metric = source.metrics.find((candidate) => candidate.key === key);
    if (!metric) return [];
    const { value, change } = summarizeMetric(metric, months, comparison);
    const isRate = metric.format === 'percent' || metric.format === 'decimal';
    const signedChange = change === null ? 0 : Number((metric.lowerIsBetter ? -change : change).toFixed(1));
    return [
      {
        key: `${sourceName}.${metric.key}`,
        label: metric.label,
        value,
        format: FORMAT_FOR_KPI[metric.format],
        change: signedChange,
        changeSuffix: isRate ? (metric.format === 'percent' ? ' pts' : '') : '%',
        note: sourceName,
        explanation: `${metric.label} from ${sourceName}${metric.lowerIsBetter ? '; lower is better, so an improvement shows as a rise' : ''}.`,
        trend: metric.values.slice(-Math.max(months, 6)),
      },
    ];
  });
}
