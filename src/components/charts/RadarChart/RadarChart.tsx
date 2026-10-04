'use client';

import { useState } from 'react';
import { AiInsight } from '@/components/ui/AiInsight/AiInsight';
import { ProgressBar } from '@/components/ui/ProgressBar/ProgressBar';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import { ChartLegend } from '../ChartLegend/ChartLegend';
import type { RadarSeries } from '../chartTypes';
import { useSeriesVisibility } from '../useSeriesVisibility';
import { RadarChartModel } from './RadarChartModel';
import styles from './RadarChart.module.scss';

type RadarChartProps = {
  axes: readonly string[];
  series: readonly RadarSeries[];
  /** Value at the outer ring (100 for scores; a percentage scale shows "%"). */
  maximum?: number;
  /** Largest diameter in px. */
  size?: number;
  insight?: string;
};

/** Radar comparison: hover an axis to compare series, click a legend name to hide it. */
export function RadarChart({ axes, series, maximum = 100, size = 340, insight }: RadarChartProps) {
  const [focusedAxis, setFocusedAxis] = useState<number | null>(null);
  const visibility = useSeriesVisibility();
  const model = new RadarChartModel(axes, maximum);
  const visibleSeries = series.filter((entry) => !visibility.isHidden(entry.name));
  const isScore = maximum === 100;
  const detailTitle = focusedAxis !== null ? `${axes[focusedAxis]}${isScore ? ' · score out of 100' : ''}` : 'Overall · average of all areas';

  return (
    <div className={styles.chart}>
      <ChartLegend
        entries={series.map((entry) => ({ name: entry.name, color: entry.color, marker: 'dot' }))}
        isHidden={visibility.isHidden}
        onToggle={visibility.toggle}
      />
      <div className={styles.body}>
        <div className={styles.canvas} style={cssVariables({ '--max-size': `${size}px` })}>
          <svg className={styles.svg} viewBox="0 0 100 100" aria-hidden="true">
            <path className={styles.grid} d={model.gridPath()} />
            <path className={styles.grid} d={model.spokesPath()} />
            {visibleSeries.map((entry, index) => (
              <polygon
                key={entry.name}
                className={classNames(styles.polygon, index === 0 && styles.primary, entry.style === 'dashed' && styles.dashed)}
                points={model.polygonPoints(entry)}
                fill={paletteColorValue(entry.color)}
                stroke={paletteColorValue(entry.color)}
              />
            ))}
          </svg>
          {visibleSeries.flatMap((entry) =>
            entry.values.map((value, axisIndex) => {
              const point = model.pointFor(axisIndex, value);
              return (
                <span
                  key={`${entry.name}-${axisIndex}`}
                  className={classNames(styles.vertex, focusedAxis === axisIndex && styles.vertexFocused)}
                  style={cssVariables({ '--x': `${point.x}%`, '--y': `${point.y}%`, '--series-color': paletteColorValue(entry.color) })}
                />
              );
            }),
          )}
          {axes.map((axis, axisIndex) => {
            const position = model.labelPosition(axisIndex);
            return (
              <button
                key={axis}
                type="button"
                className={classNames(styles.axisLabel, focusedAxis === axisIndex && styles.axisLabelFocused)}
                style={cssVariables({ '--x': `${position.x}%`, '--y': `${position.y}%` })}
                onMouseEnter={() => setFocusedAxis(axisIndex)}
                onMouseLeave={() => setFocusedAxis(null)}
                onFocus={() => setFocusedAxis(axisIndex)}
                onBlur={() => setFocusedAxis(null)}
              >
                {axis}
              </button>
            );
          })}
        </div>

        <div className={styles.details}>
          <span className={styles.detailTitle}>{detailTitle}</span>
          {visibleSeries.map((entry) => {
            const value = model.summaryValue(entry, focusedAxis);
            return (
              <div key={entry.name} className={styles.detailRow}>
                <span className={styles.detailLine}>
                  <span className={styles.detailName}>
                    <span className={styles.detailDot} style={cssVariables({ '--series-color': paletteColorValue(entry.color) })} />
                    {entry.name}
                  </span>
                  <span>{isScore ? value : `${value}%`}</span>
                </span>
                <ProgressBar value={(value / maximum) * 100} color={entry.color} label={`${entry.name}: ${value}`} />
              </div>
            );
          })}
          <span className={styles.hint}>Hover an axis to compare. Click a name to hide it.</span>
        </div>
      </div>
      <AiInsight>{insight}</AiInsight>
    </div>
  );
}
