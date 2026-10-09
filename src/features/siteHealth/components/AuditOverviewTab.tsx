'use client';

import { Card, CardHeader, CardRow, ProgressBar, ScoreRing, Text } from '@/components/ui';
import { usePageSpeedQuery } from '@/data/hooks/useSiteAuditQueries';
import { AUDIT_CATEGORIES, AUDIT_CATEGORY_LABELS, AUDIT_SEVERITY_LABELS, findAuditCheck, type AuditSeverity } from '@/domain/siteAudit/auditChecks';
import { performanceScoreRating, WEB_VITAL_RATING_LABELS, type PageSpeedStrategy } from '@/domain/siteAudit/coreWebVitals';
import type { AuditCheckResult, SiteAudit } from '@/domain/siteAudit/siteAudit';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { healthColor } from '../healthColor';
import styles from './AuditOverviewTab.module.scss';

const TOP_ISSUES = 6;
const SEVERITY_ORDER: Record<AuditSeverity, number> = { error: 0, warning: 1, notice: 2 };

type AuditOverviewTabProps = {
  clientId: string;
  audit: SiteAudit;
  checks: readonly AuditCheckResult[];
  onOpenCheck: (checkKey: string) => void;
  onOpenVitals: () => void;
};

/** The audit at a glance: health per area, the issues to start with, speed and what was crawled. */
export function AuditOverviewTab({ clientId, audit, checks, onOpenCheck, onOpenVitals }: AuditOverviewTabProps) {
  const topIssues = [...checks]
    .filter((check) => check.severity !== 'notice')
    .sort((first, second) => SEVERITY_ORDER[first.severity] - SEVERITY_ORDER[second.severity] || second.affectedCount - first.affectedCount)
    .slice(0, TOP_ISSUES);
  const affected = (checkKey: string) => checks.find((check) => check.checkKey === checkKey)?.affectedCount ?? 0;
  const brokenPages = affected('http_4xx') + affected('http_5xx') + affected('unreachable');

  return (
    <>
      <CardRow>
        <Card grow={1.2} basis={360}>
          <CardHeader title="Health by area" description="Share of pages free of errors and warnings in each area." />
          <ul className={styles.areas}>
            {AUDIT_CATEGORIES.map((category) => {
              const score = audit.categoryScores[category];
              if (score === undefined) return null;
              return (
                <li key={category} className={styles.area}>
                  <span className={styles.areaName}>{AUDIT_CATEGORY_LABELS[category]}</span>
                  <ProgressBar value={score} color={healthColor(score)} thickness="thin" label={`${AUDIT_CATEGORY_LABELS[category]} score`} />
                  <span className={styles.areaScore}>{score}</span>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card grow={1.6} basis={420}>
          <CardHeader title="Start with these" description="The errors and warnings touching the most pages." />
          {topIssues.length ? (
            <ul className={styles.topIssues}>
              {topIssues.map((check) => (
                <li key={check.checkKey}>
                  <button type="button" className={styles.topIssue} onClick={() => onOpenCheck(check.checkKey)}>
                    <span className={classNames(styles.marker, styles[check.severity])} aria-label={AUDIT_SEVERITY_LABELS[check.severity].singular} />
                    <span className={styles.topIssueTitle}>{findAuditCheck(check.checkKey)?.title ?? check.checkKey}</span>
                    <span className={styles.topIssueCount}>{pluralize(check.affectedCount, 'page')}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Text variant="caption">No errors or warnings in this audit.</Text>
          )}
        </Card>
      </CardRow>
      <CardRow>
        <SpeedSummary clientId={clientId} audit={audit} onOpen={onOpenVitals} />
        <Card grow={1.4} basis={360}>
          <CardHeader title="What was crawled" />
          <dl className={styles.facts}>
            <Fact label="Pages crawled" value={formatNumber(audit.pagesCrawled)} />
            <Fact label="Broken pages" value={formatNumber(brokenPages)} isBad={brokenPages > 0} />
            <Fact label="Redirecting pages" value={formatNumber(affected('temporary_redirects') + affected('redirect_chain'))} />
            <Fact label="Not indexable" value={formatNumber(affected('noindex_pages') + affected('canonical_to_other'))} />
            <Fact label="robots.txt" value={affected('missing_robots_txt') ? 'Missing' : 'Found'} isBad={affected('missing_robots_txt') > 0} />
            <Fact label="XML sitemap" value={affected('missing_sitemap') ? 'Missing' : 'Found'} isBad={affected('missing_sitemap') > 0} />
          </dl>
          {audit.stoppedEarlyReason ? <Text variant="caption">{audit.stoppedEarlyReason}</Text> : null}
        </Card>
      </CardRow>
    </>
  );
}

function Fact({ label, value, isBad = false }: { label: string; value: string; isBad?: boolean }) {
  return (
    <div className={styles.fact}>
      <dt className={styles.factLabel}>{label}</dt>
      <dd className={classNames(styles.factValue, isBad && styles.factBad)}>{value}</dd>
    </div>
  );
}

function SpeedSummary({ clientId, audit, onOpen }: { clientId: string; audit: SiteAudit; onOpen: () => void }) {
  const measurements = usePageSpeedQuery(clientId, audit.id).data ?? [];
  const startUrl = audit.settings ? new URL(audit.settings.startUrl).toString() : '';
  const startPage = (strategy: PageSpeedStrategy) =>
    measurements.find((measurement) => measurement.strategy === strategy && measurement.url === startUrl) ??
    measurements.find((measurement) => measurement.strategy === strategy);
  const devices = (['mobile', 'desktop'] as const).map((strategy) => ({ strategy, measurement: startPage(strategy) }));
  return (
    <Card grow={1} basis={300}>
      <CardHeader
        title="Core Web Vitals"
        description={audit.pageSpeedStatus === 'unavailable' ? audit.pageSpeedNote || 'Not measured this time.' : 'Performance score of the start page.'}
        action={
          <button type="button" className={styles.link} onClick={onOpen}>
            Details →
          </button>
        }
      />
      <div className={styles.devices}>
        {devices.map(({ strategy, measurement }) =>
          measurement && measurement.performanceScore !== null ? (
            <div key={strategy} className={styles.device}>
              <ScoreRing
                score={measurement.performanceScore}
                color={WEB_VITAL_RATING_LABELS[performanceScoreRating(measurement.performanceScore)].color}
                label={`${strategy} performance score`}
              />
              <Text variant="caption">{strategy === 'mobile' ? 'Mobile' : 'Desktop'}</Text>
            </div>
          ) : null,
        )}
      </div>
    </Card>
  );
}
