import { describe, expect, it } from 'vitest';
import type { AnalyticsSource } from '../datasets/analyticsDatasets';
import type { FunnelStage } from './funnel';
import { evaluateFunnel, FunnelMetricValues, type FunnelSources } from './FunnelCalculator';

const series = (metrics: Record<string, { values: number[]; previousYearValues?: number[] }>): AnalyticsSource =>
  ({
    metrics: Object.entries(metrics).map(([key, metric]) => ({ key, values: metric.values, previousYearValues: metric.previousYearValues ?? [] })),
  }) as unknown as AnalyticsSource;

const stage = (name: string, ...metricKeys: string[]): FunnelStage => ({ name, description: `${name} stage`, metricKeys }) as FunnelStage;

const sources: FunnelSources = {
  searchConsole: series({ impressions: { values: [1000, 1000, 2000, 2000] }, clicks: { values: [50, 50, 100, 100] } }),
  ga4: series({ sessions: { values: [80, 80, 160, 160], previousYearValues: [40, 40, 100, 100] }, conversions: { values: [4, 4, 4, 4] } }),
};

describe('FunnelMetricValues', () => {
  it('sums the period and the previous period', () => {
    expect(new FunnelMetricValues(sources, 2, 'previous_period').read('searchConsole.impressions')).toEqual({
      current: 4000,
      previous: 2000,
      isLatestTotal: false,
    });
  });

  it('compares with the same months last year', () => {
    expect(new FunnelMetricValues(sources, 2, 'previous_year').read('ga4.sessions')?.previous).toBe(200);
  });

  it('has no comparison when history is too short', () => {
    expect(new FunnelMetricValues(sources, 3, 'previous_period').read('searchConsole.clicks')?.previous).toBeNull();
  });

  it('returns null for metrics without data and lists the ones it has', () => {
    const values = new FunnelMetricValues(sources, 2, 'previous_period');
    expect(values.read('businessProfile.calls')).toBeNull();
    expect(values.availableKeys()).toEqual(expect.arrayContaining(['searchConsole.impressions', 'ga4.sessions', 'ga4.conversions']));
    expect(values.availableKeys()).not.toContain('ga4.users');
  });

  it('counts new reviews in the window and the one before', () => {
    const now = Date.parse('2026-10-14T00:00:00Z');
    const daysAgo = (days: number) => new Date(now - days * 86_400_000).toISOString();
    const values = new FunnelMetricValues({ reviewDates: [daysAgo(5), daysAgo(20), daysAgo(45), daysAgo(200)] }, 1, 'previous_period', now);
    expect(values.read('reviews.new')).toEqual({ current: 2, previous: 1, isLatestTotal: false });
  });
});

describe('evaluateFunnel', () => {
  const values = new FunnelMetricValues(sources, 2, 'previous_period');

  it('measures stages, step conversion, change and the overall rate', () => {
    const result = evaluateFunnel([stage('Seen', 'searchConsole.impressions'), stage('Visit', 'ga4.sessions'), stage('Convert', 'ga4.conversions')], values);
    expect(result.stages.map((entry) => entry.value)).toEqual([4000, 320, 8]);
    expect(result.stages[0].change).toBe(100);
    expect(result.stages[1].conversionFromPrevious).toBe(8);
    expect(result.stages[2].conversionFromPrevious).toBe(2.5);
    expect(result.overallConversion).toBe(0.2);
    expect(result.biggestDropIndex).toBe(2);
  });

  it('adds metrics within a stage and reports the missing ones', () => {
    const [seen] = evaluateFunnel([stage('Seen', 'searchConsole.impressions', 'businessProfile.views', 'not.a.metric')], values).stages;
    expect(seen.value).toBe(4000);
    expect(seen.missingMetrics).toEqual(['businessProfile.views']);
  });

  it('leaves a stage empty when none of its metrics have data', () => {
    const result = evaluateFunnel([stage('Seen', 'searchConsole.impressions'), stage('Calls', 'businessProfile.calls')], values);
    expect(result.stages[1]).toMatchObject({ value: null, change: null, conversionFromPrevious: null });
    expect(result.overallConversion).toBeNull();
    expect(result.biggestDropIndex).toBeNull();
  });

  it('handles a funnel with no stages', () => {
    expect(evaluateFunnel([], values)).toEqual({ stages: [], overallConversion: null, biggestDropIndex: null });
  });
});
