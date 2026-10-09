'use client';

import { ButtonLink, Button } from '@/components/ui';
import { severityLabel, type Alert } from '@/domain/alerts/alert';
import { routes, type ClientLinkTarget } from '@/domain/navigation/routes';
import { formatDateTime } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './AlertCard.module.scss';

type AlertCardProps = {
  alert: Alert;
  client: ClientLinkTarget;
  canEdit: boolean;
  onToggleResolved: (alert: Alert) => void;
  onSnooze: (alert: Alert) => void;
};

/** One alert: severity, when it happened, the likely cause and the way to fix it. */
export function AlertCard({ alert, client, canEdit, onToggleResolved, onSnooze }: AlertCardProps) {
  const isResolved = alert.resolvedAt !== null;
  return (
    <article className={classNames(styles.card, isResolved && styles.resolved)}>
      <div className={styles.top}>
        <span className={classNames(styles.severity, styles[alert.severity])}>{severityLabel(alert.severity)}</span>
        <time className={styles.time} dateTime={alert.occurredAt}>
          {formatDateTime(alert.occurredAt)}
        </time>
      </div>
      <h3 className={styles.title}>{alert.title}</h3>
      <p className={styles.message}>{alert.message}</p>
      <div className={styles.actions}>
        <ButtonLink href={routes.screen(alert.targetScreen, client)} variant="primary">
          {alert.actionLabel}
        </ButtonLink>
        {canEdit ? (
          <>
            <Button onClick={() => onToggleResolved(alert)}>{isResolved ? 'Reopen' : 'Resolve'}</Button>
            {!isResolved ? (
              <button type="button" className={styles.snooze} onClick={() => onSnooze(alert)}>
                Snooze a week
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </article>
  );
}
