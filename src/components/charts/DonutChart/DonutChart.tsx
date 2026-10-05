'use client';

import { useState } from 'react';
import { AiInsight } from '@/components/ui/AiInsight/AiInsight';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import type { DonutSegment } from '../chartTypes';
import styles from './DonutChart.module.scss';

const CIRCUMFERENCE = 2 * Math.PI * 40;
const SEGMENT_GAP = 1.2;

type DonutChartProps = {
  segments: readonly DonutSegment[];
  /** Diameter in px. */
  size?: number;
  centerLabel?: string;
  /** Overrides the computed total shown in the centre. */
  totalLabel?: string;
  unit?: string;
  /** Show only shares, not absolute values, in the legend. */
  hideValues?: boolean;
  insight?: string;
};

/** "12345" → "12K", "1234" → "1.2K". */
function compactValue(value: number): string {
  if (value >= 10_000) return `${Math.round(value / 1000)}K`;
  if (value >= 1000) return `${Math.round(value / 100) / 10}K`;
  return String(value);
}

/** Donut breakdown: hover a slice or legend row to highlight it and show its share in the centre. */
export function DonutChart({ segments, size = 170, centerLabel = 'Total', totalLabel, unit = '', hideValues = false, insight }: DonutChartProps) {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const shares = segments.map((segment) => segment.value / total);
  // Each slice starts where the previous slices end.
  const arcs = shares.map((share, index) => {
    const startShare = shares.slice(0, index).reduce((sum, previous) => sum + previous, 0);
    return {
      dashArray: `${Math.max(share * CIRCUMFERENCE - SEGMENT_GAP, 0.01).toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`,
      dashOffset: (-startShare * CIRCUMFERENCE).toFixed(2),
    };
  });
  const focused = focusedIndex !== null ? segments[focusedIndex] : null;
  const centerValue = focused ? `${Math.round((focused.value / total) * 100)}%` : (totalLabel ?? compactValue(total) + unit);

  return (
    <div className={styles.chart}>
      <div className={styles.body}>
        <div className={styles.ring} style={cssVariables({ '--size': `${size}px` })}>
          <svg className={styles.svg} viewBox="0 0 100 100" role="img" aria-label={segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')}>
            <circle className={styles.track} cx="50" cy="50" r="40" />
            {segments.map((segment, index) => (
              <circle
                key={segment.label}
                className={classNames(
                  styles.arc,
                  focusedIndex === index && styles.arcFocused,
                  focusedIndex !== null && focusedIndex !== index && styles.arcDimmed,
                )}
                cx="50"
                cy="50"
                r="40"
                stroke={paletteColorValue(segment.color)}
                strokeDasharray={arcs[index].dashArray}
                strokeDashoffset={arcs[index].dashOffset}
                transform="rotate(-90 50 50)"
                onMouseEnter={() => setFocusedIndex(index)}
                onMouseLeave={() => setFocusedIndex(null)}
              />
            ))}
          </svg>
          <div className={styles.center}>
            <span className={styles.centerValue}>{centerValue}</span>
            <span className={styles.centerLabel}>{focused ? focused.label : centerLabel}</span>
          </div>
        </div>
        <div className={styles.legend}>
          {segments.map((segment, index) => (
            <div
              key={segment.label}
              className={classNames(styles.legendRow, focusedIndex === index && styles.legendRowFocused)}
              onMouseEnter={() => setFocusedIndex(index)}
              onMouseLeave={() => setFocusedIndex(null)}
            >
              <span className={styles.swatch} style={cssVariables({ '--series-color': paletteColorValue(segment.color) })} />
              <span className={styles.legendLabel}>{segment.label}</span>
              <span className={styles.legendValue}>{hideValues ? '' : compactValue(segment.value) + unit}</span>
              <span className={styles.legendShare}>{Math.round((segment.value / total) * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
      <AiInsight>{insight}</AiInsight>
    </div>
  );
}
