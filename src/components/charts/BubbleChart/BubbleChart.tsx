'use client';

import { useState } from 'react';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './BubbleChart.module.scss';

export type BubblePoint = {
  key: string;
  /** 0–100 across (left to right). */
  x: number;
  /** 0–100 up (bottom to top). */
  y: number;
  /** Diameter in px. */
  size: number;
  color: PaletteColor;
  label: string;
  detail: string;
};

type BubbleChartProps = {
  points: readonly BubblePoint[];
  /** Labels for the four quadrants: top-left, top-right, bottom-left, bottom-right. */
  quadrants: readonly [string, string, string, string];
  xAxis: { start: string; label: string; end: string };
  yAxisLabel: string;
  onSelect?: (key: string) => void;
  label: string;
  /** What the bubble colors mean. */
  legend?: readonly { label: string; color: PaletteColor }[];
};

/** A scatter of sized bubbles over four labelled quadrants (e.g. effort vs reward). Hover for detail, click to open. */
export function BubbleChart({ points, quadrants, xAxis, yAxisLabel, onSelect, label, legend = [] }: BubbleChartProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const hovered = points.find((point) => point.key === hoveredKey);
  return (
    <div className={styles.chart}>
      <div className={styles.topRow}>
        <span className={styles.yLabel}>{yAxisLabel}</span>
        <span className={styles.legend}>
          {legend.map((entry) => (
            <span key={entry.label} className={styles.legendItem} style={cssVariables({ '--color': paletteColorValue(entry.color) })}>
              <span className={styles.legendDot} />
              {entry.label}
            </span>
          ))}
        </span>
      </div>
      <div className={styles.plot} role="group" aria-label={label}>
        {quadrants.map((quadrant, index) => (
          <span key={quadrant} className={classNames(styles.quadrant, styles[`quadrant${index}`])}>
            {quadrant}
          </span>
        ))}
        {points.map((point) => (
          <button
            key={point.key}
            type="button"
            className={classNames(styles.bubble, hoveredKey && hoveredKey !== point.key && styles.dimmed)}
            style={cssVariables({
              '--x': `${clamp(point.x)}%`,
              '--y': `${clamp(point.y)}%`,
              '--size': `${point.size}px`,
              '--color': paletteColorValue(point.color),
            })}
            aria-label={`${point.label}: ${point.detail}`}
            onMouseEnter={() => setHoveredKey(point.key)}
            onMouseLeave={() => setHoveredKey(null)}
            onFocus={() => setHoveredKey(point.key)}
            onBlur={() => setHoveredKey(null)}
            onClick={() => onSelect?.(point.key)}
          />
        ))}
        {hovered ? (
          <div
            className={classNames(styles.tooltip, hovered.x > 60 && styles.tooltipLeft)}
            style={cssVariables({ '--x': `${clamp(hovered.x)}%`, '--y': `${clamp(hovered.y)}%` })}
            aria-hidden="true"
          >
            <span className={styles.tooltipTitle}>{hovered.label}</span>
            <span>{hovered.detail}</span>
            {onSelect ? <span className={styles.tooltipHint}>Click to open</span> : null}
          </div>
        ) : null}
      </div>
      <div className={styles.xAxis}>
        <span>{xAxis.start}</span>
        <span>{xAxis.label}</span>
        <span>{xAxis.end}</span>
      </div>
    </div>
  );
}

function clamp(percent: number): number {
  return Math.max(3, Math.min(97, percent));
}
