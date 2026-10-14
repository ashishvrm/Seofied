import { describe, expect, it } from 'vitest';
import type { MetricSeries } from '../datasets/analyticsDatasets';
import { dashboardPreferencesSetting, rangeMonthCount, summarizeMetric } from './analyticsRange';

const series = (overrides: Partial<MetricSeries>): MetricSeries =>
  ({ key: 'sessions', aggregation: 'sum', format: 'count', values: [], previousYearValues: [], ...overrides }) as MetricSeries;

describe('rangeMonthCount', () => {
  it('counts whole months for fixed ranges', () => {
    expect(rangeMonthCount('last_month')).toBe(1);
    expect(rangeMonthCount('last_6_months')).toBe(6);
    expect(rangeMonthCount('last_12_months')).toBe(12);
  });

  it('counts the completed months of this year, at least one', () => {
    expect(rangeMonthCount('year_to_date', new Date(2026, 9, 14))).toBe(9);
    expect(rangeMonthCount('year_to_date', new Date(2026, 0, 14))).toBe(1);
  });
});

describe('summarizeMetric', () => {
  it('sums the period and compares with the months before as a percentage', () => {
    expect(summarizeMetric(series({ values: [100, 100, 150, 150] }), 2, 'previous_period')).toEqual({ value: 300, change: 50 });
  });

  it('compares with the same months last year', () => {
    expect(summarizeMetric(series({ values: [10, 20], previousYearValues: [5, 10, 10] }), 2, 'previous_year')).toEqual({ value: 30, change: 50 });
  });

  it('averages rates and reports the change in points', () => {
    expect(summarizeMetric(series({ aggregation: 'average', format: 'percent', values: [40, 40, 45, 47] }), 2, 'previous_period')).toEqual({
      value: 46,
      change: 6,
    });
  });

  it('has no change without a full baseline or from zero', () => {
    expect(summarizeMetric(series({ values: [100, 120] }), 2, 'previous_period').change).toBeNull();
    expect(summarizeMetric(series({ values: [0, 50] }), 1, 'previous_period')).toEqual({ value: 50, change: null });
  });

  it('is zero with no data', () => {
    expect(summarizeMetric(series({}), 3, 'previous_period')).toEqual({ value: 0, change: null });
  });
});

describe('dashboardPreferencesSetting', () => {
  it('falls back to its default for stored values from older versions', () => {
    expect(dashboardPreferencesSetting.read({ range: 'last_month', comparison: 'previous_year', hiddenSections: ['x'] })).toEqual({
      range: 'last_month',
      comparison: 'previous_year',
    });
    expect(dashboardPreferencesSetting.read({ range: 'forever' })).toEqual(dashboardPreferencesSetting.defaultValue);
    expect(dashboardPreferencesSetting.read(null)).toEqual(dashboardPreferencesSetting.defaultValue);
  });
});
