import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './BarList.module.scss';

export type BarListItem = {
  label: string;
  value: number;
  /** The value as shown at the end of the row ("$186K"). */
  displayValue: string;
  color?: PaletteColor;
  /** Draws the row in bold (the client's own row). */
  isHighlighted?: boolean;
  /** Extra detail after the value, such as a change badge. */
  trailing?: ReactNode;
};

type BarListProps = {
  items: readonly BarListItem[];
  /** Read by screen readers before the rows. */
  label: string;
};

/** Labelled horizontal bars scaled to the largest value: quick comparisons of a handful of things. */
export function BarList({ items, label }: BarListProps) {
  const largest = Math.max(...items.map((item) => item.value), 1);
  const hasTrailing = items.some((item) => item.trailing !== undefined);
  return (
    <ul className={classNames(styles.list, hasTrailing && styles.withTrailing)} aria-label={label}>
      {items.map((item) => (
        <li key={item.label} className={classNames(styles.row, item.isHighlighted && styles.highlighted)}>
          <span className={styles.label}>{item.label}</span>
          <span className={styles.track}>
            <span
              className={styles.bar}
              style={cssVariables({ '--bar-share': `${(item.value / largest) * 100}%`, '--bar-color': item.color ? paletteColorValue(item.color) : undefined })}
            />
          </span>
          <span className={styles.value}>{item.displayValue}</span>
          {hasTrailing ? <span className={styles.trailing}>{item.trailing}</span> : null}
        </li>
      ))}
    </ul>
  );
}
