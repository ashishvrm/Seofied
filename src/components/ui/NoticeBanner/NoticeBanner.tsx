import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './NoticeBanner.module.scss';

type NoticeBannerProps = {
  tone?: 'warning' | 'info';
  /** Bold lead-in ("Heads up —"). */
  lead?: string;
  children: ReactNode;
  /** A button or link on the right. */
  action?: ReactNode;
};

/** A one-line callout above a screen's content: something needs attention, with the next step. */
export function NoticeBanner({ tone = 'info', lead, children, action }: NoticeBannerProps) {
  return (
    <div className={classNames(styles.banner, styles[tone])} role={tone === 'warning' ? 'alert' : 'status'}>
      <span className={styles.marker} aria-hidden="true" />
      <span className={styles.text}>
        {lead ? <strong className={styles.lead}>{lead} </strong> : null}
        {children}
      </span>
      {action}
    </div>
  );
}
