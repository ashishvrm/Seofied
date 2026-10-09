import { formatChange } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './DeltaBadge.module.scss';

type DeltaBadgeProps = {
  /** The change; null when there is no earlier period to compare with. */
  value: number | null;
  /** Unit after the number: " pts", "%". */
  suffix?: string;
  /** For metrics where going down is good (e.g. average position, load time). */
  lowerIsBetter?: boolean;
  className?: string;
};

type DeltaTone = 'improved' | 'worsened' | 'unchanged';

/** Green when the change is an improvement, red when it is a decline and grey when nothing moved. */
function deltaTone(value: number | null, lowerIsBetter: boolean): DeltaTone {
  if (!value) return 'unchanged';
  const isImprovement = lowerIsBetter ? value < 0 : value > 0;
  return isImprovement ? 'improved' : 'worsened';
}

const TONE_DESCRIPTIONS: Record<DeltaTone, string> = { improved: 'improvement', worsened: 'decline', unchanged: 'no change' };

/** What a screen reader hears: "Up 12%, improvement". */
function describeDelta(value: number | null, suffix: string, tone: DeltaTone): string {
  if (value === null) return 'No earlier period to compare with';
  if (value === 0) return 'No change';
  return `${value > 0 ? 'Up' : 'Down'} ${Math.abs(value)}${suffix}, ${TONE_DESCRIPTIONS[tone]}`;
}

/** A change indicator: "▲ 3.1 pts", colored by whether the move is good or bad for the metric. */
export function DeltaBadge({ value, suffix = '', lowerIsBetter = false, className }: DeltaBadgeProps) {
  const tone = deltaTone(value, lowerIsBetter);
  const text = value === null ? '—' : formatChange(value, suffix);
  const description = describeDelta(value, suffix, tone);
  return (
    <span className={classNames(styles.delta, styles[tone], className)} title={description} aria-label={description}>
      {text}
    </span>
  );
}
