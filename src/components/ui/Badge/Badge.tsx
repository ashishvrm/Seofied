import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './Badge.module.scss';

/** A small tinted label in a palette color ("Urgent", "On track", a topic name). */
export function Badge({ color = 'chart-2', children, className }: { color?: PaletteColor; children: ReactNode; className?: string }) {
  return (
    <span className={classNames(styles.badge, className)} style={cssVariables({ '--badge-color': paletteColorValue(color) })}>
      {children}
    </span>
  );
}

/** A colored dot used as a status or series marker. */
export function StatusDot({ color, shape = 'round', size = 'md' }: { color: PaletteColor; shape?: 'round' | 'square'; size?: 'sm' | 'md' }) {
  return (
    <span
      className={classNames(styles.dot, styles[shape], styles[`dot-${size}`])}
      style={cssVariables({ '--dot-color': paletteColorValue(color) })}
      aria-hidden="true"
    />
  );
}

/** A numeric count pill (unread notifications, items needing attention). */
export function CountBadge({ count, tone = 'danger' }: { count: number; tone?: 'danger' | 'subtle' }) {
  if (count <= 0) return null;
  return <span className={classNames(styles.count, styles[`count-${tone}`])}>{count > 99 ? '99+' : count}</span>;
}
