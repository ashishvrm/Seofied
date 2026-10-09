'use client';

import { useState } from 'react';
import { Card, EmptyState, Select, SegmentedControl, Text } from '@/components/ui';
import {
  AUDIT_CATEGORIES,
  AUDIT_CATEGORY_LABELS,
  AUDIT_SEVERITIES,
  AUDIT_SEVERITY_LABELS,
  findAuditCheck,
  type AuditCategory,
  type AuditSeverity,
} from '@/domain/siteAudit/auditChecks';
import { compareCheck, fixedChecks, type AuditCheckResult } from '@/domain/siteAudit/siteAudit';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { AuditCheckRow, type CheckActions } from './AuditCheckRow';
import styles from './AuditIssuesTab.module.scss';

type AuditIssuesTabProps = {
  clientId: string;
  auditId: string;
  checks: readonly AuditCheckResult[];
  previousChecks: readonly AuditCheckResult[] | null;
  /** Opened from another screen (?check=missing_title). */
  initialCheckKey: string | null;
  actions: CheckActions;
};

type CategoryFilter = AuditCategory | 'all';

/** Every failed check, split into errors, warnings and notices, biggest first. */
export function AuditIssuesTab({ clientId, auditId, checks, previousChecks, initialCheckKey, actions }: AuditIssuesTabProps) {
  const initialSeverity = checks.find((check) => check.checkKey === initialCheckKey)?.severity;
  const [severity, setSeverity] = useState<AuditSeverity>(initialSeverity ?? firstWithIssues(checks));
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [openCheck, setOpenCheck] = useState<string | null>(initialCheckKey);

  const totals = Object.fromEntries(
    AUDIT_SEVERITIES.map((level) => [level, checks.filter((check) => check.severity === level).reduce((total, check) => total + check.affectedCount, 0)]),
  ) as Record<AuditSeverity, number>;
  const shown = checks
    .filter((check) => check.severity === severity && (category === 'all' || check.category === category))
    .sort((first, second) => second.affectedCount - first.affectedCount);
  const fixed = fixedChecks(checks, previousChecks);

  return (
    <div className={styles.tab}>
      <div className={styles.toolbar}>
        <SegmentedControl
          label="Severity"
          options={AUDIT_SEVERITIES.map((level) => ({ value: level, label: `${AUDIT_SEVERITY_LABELS[level].plural} · ${formatNumber(totals[level])}` }))}
          value={severity}
          onChange={setSeverity}
        />
        <Select
          size="sm"
          aria-label="Area"
          options={[{ value: 'all', label: 'All areas' }, ...AUDIT_CATEGORIES.map((value) => ({ value, label: AUDIT_CATEGORY_LABELS[value] }))]}
          value={category}
          onChange={setCategory}
        />
      </div>
      <Card padding="list" stacked={false}>
        {shown.length ? (
          <ul className={styles.list} aria-label={AUDIT_SEVERITY_LABELS[severity].plural}>
            {shown.map((result) => {
              const definition = findAuditCheck(result.checkKey);
              if (!definition) return null;
              return (
                <AuditCheckRow
                  key={result.checkKey}
                  clientId={clientId}
                  auditId={auditId}
                  result={result}
                  definition={definition}
                  trend={compareCheck(result.checkKey, previousChecks)}
                  isOpen={openCheck === result.checkKey}
                  onToggle={() => setOpenCheck((current) => (current === result.checkKey ? null : result.checkKey))}
                  actions={actions}
                />
              );
            })}
          </ul>
        ) : (
          <EmptyState
            message={`No ${AUDIT_SEVERITY_LABELS[severity].plural.toLowerCase()}${category === 'all' ? '' : ` in ${AUDIT_CATEGORY_LABELS[category].toLowerCase()}`}. Nice.`}
          />
        )}
      </Card>
      {fixed.length ? (
        <Card>
          <Text variant="eyebrow">Fixed since the last audit</Text>
          <ul className={styles.fixed}>
            {fixed.map((check) => (
              <li key={check.checkKey} className={styles.fixedCheck}>
                <span className={styles.fixedMark} aria-hidden="true">
                  ✓
                </span>
                {findAuditCheck(check.checkKey)?.title ?? check.checkKey}
                <span className={styles.fixedCount}>was {pluralize(check.affectedCount, 'page')}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}

function firstWithIssues(checks: readonly AuditCheckResult[]): AuditSeverity {
  return AUDIT_SEVERITIES.find((level) => checks.some((check) => check.severity === level)) ?? 'error';
}
