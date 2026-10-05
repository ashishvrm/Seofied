'use client';

import { Badge, Button, Text } from '@/components/ui';
import { issueStatusLabel, severityOf, type SiteIssue } from '@/domain/siteHealth/siteIssue';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './IssueCard.module.scss';

export type IssueActions = {
  canEdit: boolean;
  onSendToDevelopers: (issue: SiteIssue) => void;
  onCopyFix: (issue: SiteIssue) => void;
  onMarkFixed: (issue: SiteIssue) => void;
  onReopen: (issue: SiteIssue) => void;
};

type IssueCardProps = {
  issue: SiteIssue;
  isOpen: boolean;
  onToggle: () => void;
  actions: IssueActions;
  /** Compact rows for the long tail; the full card for the fix-first list. */
  variant?: 'featured' | 'compact';
};

/** One issue: what's wrong in plain words, what it costs, and exactly how to fix it. */
export function IssueCard({ issue, isOpen, onToggle, actions, variant = 'featured' }: IssueCardProps) {
  const severity = severityOf(issue.severity);
  const panelId = `issue-${issue.id}`;
  return (
    <article className={classNames(styles.card, styles[variant])}>
      <button type="button" className={styles.summary} onClick={onToggle} aria-expanded={isOpen} aria-controls={panelId}>
        <span className={styles.main}>
          <span className={styles.labels}>
            <Badge color={severity.color}>{severity.label}</Badge>
            <span className={styles.technical}>
              {issue.technicalName}
              {issue.location ? ` · ${issue.location}` : ''}
            </span>
          </span>
          <span className={styles.title}>{issue.title}</span>
          <span className={styles.facts}>
            <span>{issue.monthlyVisitsAtRisk ? `~${formatNumber(issue.monthlyVisitsAtRisk)} visits/mo` : 'Trust signal'}</span>
            <span>{pluralize(issue.affectedPages, 'page')}</span>
            {variant === 'featured' && issue.effortLabel ? <span>{issue.effortLabel}</span> : null}
            {issue.healthPoints ? <span>+{issue.healthPoints} score</span> : null}
          </span>
        </span>
        {issue.status !== 'open' ? <span className={styles.status}>{issueStatusLabel(issue.status)}</span> : null}
        <span className={styles.chevron} aria-hidden="true">
          {isOpen ? '−' : '+'}
        </span>
      </button>
      {isOpen ? (
        <div id={panelId} className={styles.details}>
          <div className={styles.explanation}>
            <Text variant="eyebrow">In plain words</Text>
            <p className={styles.why}>{issue.explanation}</p>
            {issue.fixSteps.length ? (
              <>
                <Text variant="eyebrow">How to fix it</Text>
                <ol className={styles.steps}>
                  {issue.fixSteps.map((step, index) => (
                    <li key={step} className={styles.step}>
                      <span className={styles.stepNumber}>{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
          </div>
          <div className={styles.fix}>
            {issue.fixSnippet ? (
              <>
                <Text variant="eyebrow">The fix</Text>
                <pre className={styles.snippet}>{issue.fixSnippet}</pre>
              </>
            ) : null}
            {issue.sampleUrls.length ? (
              <>
                <Text variant="eyebrow">Example pages</Text>
                <ul className={styles.urls}>
                  {issue.sampleUrls.map((url) => (
                    <li key={url}>{url}</li>
                  ))}
                </ul>
              </>
            ) : null}
            <IssueActionButtons issue={issue} actions={actions} />
          </div>
        </div>
      ) : null}
    </article>
  );
}

function IssueActionButtons({ issue, actions }: { issue: SiteIssue; actions: IssueActions }) {
  if (!actions.canEdit) return null;
  if (issue.status === 'fixed' || issue.status === 'ignored') {
    return (
      <div className={styles.actions}>
        <Button size="sm" onClick={() => actions.onReopen(issue)}>
          Reopen
        </Button>
      </div>
    );
  }
  return (
    <div className={styles.actions}>
      {issue.status === 'open' ? (
        <Button size="sm" variant="primary" onClick={() => actions.onSendToDevelopers(issue)}>
          Send to developers
        </Button>
      ) : null}
      {issue.fixSnippet ? (
        <Button size="sm" onClick={() => actions.onCopyFix(issue)}>
          Copy fix
        </Button>
      ) : null}
      <Button size="sm" variant="ghost" onClick={() => actions.onMarkFixed(issue)}>
        Mark fixed
      </Button>
    </div>
  );
}
