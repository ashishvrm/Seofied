'use client';

import { Badge, Button, LoadingState, Text } from '@/components/ui';
import { useAuditFindingsQuery } from '@/data/hooks/useSiteAuditQueries';
import { AUDIT_CATEGORY_LABELS, AUDIT_SEVERITY_LABELS, type AuditCheckDefinition } from '@/domain/siteAudit/auditChecks';
import type { AuditCheckResult, CheckTrend } from '@/domain/siteAudit/siteAudit';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './AuditCheckRow.module.scss';

export type CheckActions = {
  canEdit: boolean;
  onSendToDevelopers: (check: AuditCheckDefinition, affectedCount: number) => void;
  onCopyUrls: (urls: string[]) => void;
  onIgnore: (check: AuditCheckDefinition) => void;
};

type AuditCheckRowProps = {
  clientId: string;
  auditId: string;
  result: AuditCheckResult;
  definition: AuditCheckDefinition;
  trend: CheckTrend;
  isOpen: boolean;
  onToggle: () => void;
  actions: CheckActions;
};

/** One failed check: how many pages, what changed since last time, and when opened why it matters, how to fix it and where. */
export function AuditCheckRow({ clientId, auditId, result, definition, trend, isOpen, onToggle, actions }: AuditCheckRowProps) {
  const severity = AUDIT_SEVERITY_LABELS[definition.severity];
  const detailsId = `check-${definition.key}`;
  return (
    <li className={classNames(styles.row, isOpen && styles.open)}>
      <button type="button" className={styles.summary} onClick={onToggle} aria-expanded={isOpen} aria-controls={detailsId}>
        <span className={classNames(styles.marker, styles[definition.severity])} aria-label={severity.singular} />
        <span className={styles.titleBlock}>
          <span className={styles.title}>{definition.title}</span>
          <span className={styles.category}>{AUDIT_CATEGORY_LABELS[definition.category]}</span>
        </span>
        <TrendLabel trend={trend} count={result.affectedCount} />
        <span className={styles.count}>{pluralize(result.affectedCount, 'page')}</span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>
      {isOpen ? (
        <div id={detailsId} className={styles.details}>
          <div className={styles.explain}>
            <div className={styles.explainBlock}>
              <Text variant="eyebrow">Why it matters</Text>
              <p className={styles.why}>{definition.why}</p>
            </div>
            <div className={styles.explainBlock}>
              <Text variant="eyebrow">How to fix it</Text>
              <ol className={styles.steps}>
                {definition.howToFix.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
          <AffectedPages clientId={clientId} auditId={auditId} definition={definition} affectedCount={result.affectedCount} actions={actions} />
        </div>
      ) : null}
    </li>
  );
}

function TrendLabel({ trend, count }: { trend: CheckTrend; count: number }) {
  if (trend.isNew) return <Badge color="danger">New</Badge>;
  if (trend.previousCount === null || trend.previousCount === count) return <span className={styles.trendPlaceholder} />;
  const difference = count - trend.previousCount;
  return (
    <span className={classNames(styles.trend, difference > 0 ? styles.worse : styles.better)} title={`${formatNumber(trend.previousCount)} last audit`}>
      {difference > 0 ? `+${formatNumber(difference)}` : `−${formatNumber(Math.abs(difference))}`}
    </span>
  );
}

function AffectedPages({
  clientId,
  auditId,
  definition,
  affectedCount,
  actions,
}: {
  clientId: string;
  auditId: string;
  definition: AuditCheckDefinition;
  affectedCount: number;
  actions: CheckActions;
}) {
  const findings = useAuditFindingsQuery(clientId, auditId, definition.key);
  if (findings.isPending) return <LoadingState message="Loading affected pages…" />;
  const rows = findings.data ?? [];
  return (
    <div className={styles.affected}>
      <div className={styles.affectedHeader}>
        <Text variant="eyebrow">
          Affected pages{rows.length < affectedCount ? ` · first ${formatNumber(rows.length)} of ${formatNumber(affectedCount)}` : ''}
        </Text>
        <div className={styles.actions}>
          <Button size="sm" variant="ghost" onClick={() => actions.onCopyUrls(rows.map((row) => row.url))} disabled={!rows.length}>
            Copy URLs
          </Button>
          {actions.canEdit ? (
            <>
              <Button size="sm" variant="ghost" onClick={() => actions.onIgnore(definition)}>
                Ignore this check
              </Button>
              <Button size="sm" variant="primary" onClick={() => actions.onSendToDevelopers(definition, affectedCount)}>
                Send to developers
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <ul className={styles.findings}>
        {rows.map((finding) => (
          <li key={finding.url} className={styles.finding}>
            <a href={finding.url} target="_blank" rel="noopener noreferrer nofollow" className={styles.url}>
              {finding.url}
            </a>
            {finding.detail ? <span className={styles.detail}>{finding.detail}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
