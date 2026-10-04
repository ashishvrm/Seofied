import { formatChange } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './DeltaBadge.module.scss';

type DeltaBadgeProps = {
  value: number;
  /** Unit after the number: " pts", "%". */
  suffix?: string;
  /** For metrics where going down is good (e.g. average position, load time). */
  lowerIsBetter?: boolean;
  className?: string;
};

/** A change indicator: "▲ 3.1 pts" on a tint, or "▼ 0.4" in the warning color. */
export function DeltaBadge({ value, suffix = '', lowerIsBetter = false, className }: DeltaBadgeProps) {
  const isBad = lowerIsBetter ? value > 0 : value < 0;
  return <span className={classNames(styles.delta, isBad ? styles.bad : styles.good, className)}>{formatChange(value, suffix)}</span>;
}
