'use client';

import { useState } from 'react';
import { Card, CardHeader, EmptyState, LoadingState, NoticeBanner, ScoreRing, SegmentedControl, Text } from '@/components/ui';
import { usePageSpeedQuery } from '@/data/hooks/useSiteAuditQueries';
import {
  formatWebVital,
  performanceScoreRating,
  rateWebVital,
  WEB_VITAL_DEFINITIONS,
  WEB_VITAL_RATING_LABELS,
  type PageSpeedMeasurement,
  type PageSpeedStrategy,
  type WebVital,
  type WebVitalRating,
} from '@/domain/siteAudit/coreWebVitals';
import type { SiteAudit } from '@/domain/siteAudit/siteAudit';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './CoreWebVitalsTab.module.scss';

const STRATEGIES: readonly { value: PageSpeedStrategy; label: string }[] = [
  { value: 'mobile', label: 'Mobile' },
  { value: 'desktop', label: 'Desktop' },
];

/** The three Core Web Vitals first, then the supporting lab metrics. */
const FIELD_VITALS: readonly WebVital[] = ['lcp', 'inp', 'cls', 'fcp', 'ttfb'];
const LAB_VITALS: readonly Exclude<WebVital, 'inp'>[] = ['lcp', 'tbt', 'cls', 'fcp', 'ttfb'];

/** Core Web Vitals for the key pages from Google PageSpeed Insights: real visitors where Google has data, the lab test always. */
export function CoreWebVitalsTab({ clientId, audit }: { clientId: string; audit: SiteAudit }) {
  const [strategy, setStrategy] = useState<PageSpeedStrategy>('mobile');
  const query = usePageSpeedQuery(clientId, audit.id);
  if (query.isPending) return <LoadingState message="Loading Core Web Vitals…" />;
  const measurements = (query.data ?? []).filter((measurement) => measurement.strategy === strategy);

  return (
    <div className={styles.tab}>
      <div className={styles.toolbar}>
        <SegmentedControl label="Device" options={STRATEGIES} value={strategy} onChange={setStrategy} />
        <Text variant="caption">Measured with Google PageSpeed Insights during this audit.</Text>
      </div>
      {audit.pageSpeedStatus === 'unavailable' ? (
        <NoticeBanner tone="warning">{audit.pageSpeedNote || 'Core Web Vitals couldn’t be measured this time.'}</NoticeBanner>
      ) : null}
      {measurements.length ? (
        measurements.map((measurement) => <PageVitalsCard key={measurement.url} measurement={measurement} />)
      ) : audit.pageSpeedStatus === 'unavailable' ? null : (
        <EmptyState message="No pages were measured in this audit." />
      )}
    </div>
  );
}

function PageVitalsCard({ measurement }: { measurement: PageSpeedMeasurement }) {
  const { performanceScore, field, lab, opportunities, error } = measurement;
  const hasField = Object.keys(field.metrics).length > 0;
  return (
    <Card>
      <CardHeader
        title={measurement.url}
        description={
          error ||
          (hasField
            ? 'Real Chrome visitors over the last 28 days, and a lab test of this page.'
            : 'Not enough real-visitor data from Google yet — showing the lab test.')
        }
      />
      {error ? null : (
        <div className={styles.body}>
          {performanceScore !== null ? (
            <div className={styles.score}>
              <ScoreRing
                score={performanceScore}
                size="lg"
                color={WEB_VITAL_RATING_LABELS[performanceScoreRating(performanceScore)].color}
                label="Performance score"
              />
              <Text variant="caption">Performance score</Text>
            </div>
          ) : null}
          <div className={styles.metrics}>
            {hasField ? (
              <section className={styles.section} aria-label="Real visitors">
                <div className={styles.sectionHeading}>
                  <Text variant="eyebrow">Real visitors (75th percentile)</Text>
                  {field.overall ? <RatingBadge rating={field.overall} prefix="Core Web Vitals: " /> : null}
                </div>
                <div className={styles.grid}>
                  {FIELD_VITALS.filter((vital) => field.metrics[vital]).map((vital) => {
                    const metric = field.metrics[vital];
                    return metric ? <VitalTile key={vital} vital={vital} value={metric.p75} rating={metric.rating} /> : null;
                  })}
                </div>
              </section>
            ) : null}
            <section className={styles.section} aria-label="Lab test">
              <Text variant="eyebrow">Lab test</Text>
              <div className={styles.grid}>
                {LAB_VITALS.map((vital) => {
                  const value = lab[vital];
                  return value === undefined ? null : <VitalTile key={vital} vital={vital} value={value} rating={rateWebVital(vital, value)} />;
                })}
              </div>
            </section>
            {opportunities.length ? (
              <section className={styles.section} aria-label="Biggest wins">
                <Text variant="eyebrow">Biggest wins</Text>
                <ul className={styles.opportunities}>
                  {opportunities.map((opportunity) => (
                    <li key={opportunity.title} className={styles.opportunity}>
                      <span>{opportunity.title}</span>
                      <span className={styles.savings}>saves ~{formatNumber(Math.round(opportunity.savingsMs / 100) / 10)} s</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      )}
    </Card>
  );
}

function VitalTile({ vital, value, rating }: { vital: WebVital; value: number; rating: WebVitalRating }) {
  const definition = WEB_VITAL_DEFINITIONS[vital];
  return (
    <div className={classNames(styles.vital, styles[rating])} title={definition.description}>
      <span className={styles.vitalName}>
        {definition.label}
        {definition.isCore ? <span className={styles.core}>Core</span> : null}
      </span>
      <span className={styles.vitalValue}>{formatWebVital(vital, value)}</span>
      <RatingBadge rating={rating} />
    </div>
  );
}

function RatingBadge({ rating, prefix = '' }: { rating: WebVitalRating; prefix?: string }) {
  return (
    <span className={classNames(styles.rating, styles[`rating-${rating}`])}>
      {prefix}
      {WEB_VITAL_RATING_LABELS[rating].label}
    </span>
  );
}
