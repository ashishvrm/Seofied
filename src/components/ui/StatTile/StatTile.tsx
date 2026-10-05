import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './StatTile.module.scss';

type StatTileProps = { label: string; value: ReactNode; tone?: 'default' | 'success' | 'danger' };

/** A small labelled number in a row of stats ("Moved up 612"). */
export function StatTile({ label, value, tone = 'default' }: StatTileProps) {
  return (
    <div className={styles.tile}>
      <span className={styles.label}>{label}</span>
      <span className={classNames(styles.value, styles[tone])}>{value}</span>
    </div>
  );
}

/** Stat tiles laid out evenly, wrapping on narrow screens. */
export function StatTileRow({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}
