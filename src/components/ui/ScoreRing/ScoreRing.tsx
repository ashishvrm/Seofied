import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './ScoreRing.module.scss';

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type ScoreRingProps = {
  /** 0–100. */
  score: number;
  color?: PaletteColor;
  size?: 'sm' | 'md' | 'lg';
  /** What the score measures, for screen readers ("Ready score"). */
  label: string;
  children?: ReactNode;
};

/** A circular gauge with the score in the middle (readiness, health, quality). */
export function ScoreRing({ score, color = 'ink', size = 'md', label, children }: ScoreRingProps) {
  const filled = (CIRCUMFERENCE * Math.max(0, Math.min(100, score))) / 100;
  return (
    <div
      className={classNames(styles.ring, styles[size])}
      role="img"
      aria-label={`${label}: ${Math.round(score)} out of 100`}
      style={cssVariables({ '--ring-color': paletteColorValue(color), '--ring-dash': `${filled.toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}` })}
    >
      <svg viewBox="0 0 100 100" className={styles.graphic} aria-hidden="true">
        <circle className={styles.track} cx="50" cy="50" r={RADIUS} />
        {filled > 0 ? <circle className={styles.fill} cx="50" cy="50" r={RADIUS} /> : null}
      </svg>
      <span className={styles.value}>{children ?? Math.round(score)}</span>
    </div>
  );
}
