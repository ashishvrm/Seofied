'use client';

import { useState } from 'react';
import { AiInsight } from '@/components/ui/AiInsight/AiInsight';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import { ChartLegend } from '../ChartLegend/ChartLegend';
import type { ChartEvent, TrendSeries, ValueFormat } from '../chartTypes';
import { useSeriesVisibility } from '../useSeriesVisibility';
import { TREND_VIEW_WIDTH, TrendChartModel } from './TrendChartModel';
import styles from './TrendChart.module.scss';

type TrendChartProps = {
  series: readonly TrendSeries[];
  labels: readonly string[];
  height?: number;
  format?: ValueFormat;
  inverted?: boolean;
  minimum?: number;
  maximum?: number;
  /** Index from which values are a forecast (shaded background). */
  forecastFromIndex?: number;
  events?: readonly ChartEvent[];
  showLegend?: boolean;
  insight?: string;
};

/** Interactive line chart: hover for a crosshair with values, click legend names to hide series. */
export function TrendChart({
  series,
  labels,
  height = 220,
  format,
  inverted,
  minimum,
  maximum,
  forecastFromIndex,
  events = [],
  showLegend = true,
  insight,
}: TrendChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const visibility = useSeriesVisibility();
  const visibleSeries = series.filter((entry) => !visibility.isHidden(entry.name));
  const model = new TrendChartModel(visibleSeries, labels, { height, inverted, minimum, maximum, format });
  const hoveredSeries =
    hoveredIndex === null ? [] : visibleSeries.filter((entry) => entry.values[hoveredIndex] !== null && entry.values[hoveredIndex] !== undefined);

  return (
    <div className={styles.chart}>
      {showLegend && series.length > 1 ? (
        <ChartLegend
          entries={series.map((entry) => ({ name: entry.name, color: entry.color, marker: entry.style === 'dashed' ? 'dashedLine' : 'line' }))}
          isHidden={visibility.isHidden}
          onToggle={visibility.toggle}
        />
      ) : null}

      <div className={styles.frame} style={cssVariables({ '--plot-height': `${height}px` })}>
        <div className={styles.yAxis} aria-hidden="true">
          {model.gridLines().map((line) => (
            <span key={line.label + line.offsetPercent} className={styles.yLabel} style={cssVariables({ '--offset': `${line.offsetPercent}%` })}>
              {line.label}
            </span>
          ))}
        </div>

        <div className={styles.plot} onMouseLeave={() => setHoveredIndex(null)} role="img" aria-label={series.map((entry) => entry.name).join(', ')}>
          {forecastFromIndex !== undefined ? (
            <div className={styles.forecast} style={cssVariables({ '--start': `${(forecastFromIndex / model.pointCount) * 100}%` })}>
              <span>Forecast</span>
            </div>
          ) : null}
          {model.gridLines().map((line) => (
            <div key={line.offsetPercent} className={styles.gridLine} style={cssVariables({ '--offset': `${line.offsetPercent}%` })} />
          ))}
          {events.map((event) => (
            <div key={event.index + event.label} className={styles.event} style={cssVariables({ '--x': `${model.xPercent(event.index)}%` })}>
              <span className={styles.eventLabel}>{event.label}</span>
            </div>
          ))}

          <svg className={styles.lines} viewBox={`0 0 ${TREND_VIEW_WIDTH} ${height}`} preserveAspectRatio="none" aria-hidden="true">
            {model.drawSeries().map(({ series: entry, linePoints, areaPoints }) => (
              <g key={entry.name}>
                {areaPoints ? <polygon className={styles.area} points={areaPoints} fill={paletteColorValue(entry.color)} /> : null}
                <polyline
                  className={classNames(styles.line, entry.style === 'dashed' && styles.dashed, entry.weight === 'thin' && styles.thin)}
                  points={linePoints}
                  stroke={paletteColorValue(entry.color)}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}
          </svg>

          {hoveredIndex !== null && hoveredSeries.length ? (
            <>
              <div className={styles.crosshair} style={cssVariables({ '--x': `${model.xPercent(hoveredIndex)}%` })} />
              {hoveredSeries.map((entry) => (
                <div
                  key={entry.name}
                  className={styles.marker}
                  style={cssVariables({
                    '--x': `${model.xPercent(hoveredIndex)}%`,
                    '--y': `${model.yFraction(entry.values[hoveredIndex] as number) * 100}%`,
                    '--series-color': paletteColorValue(entry.color),
                  })}
                />
              ))}
              <div
                className={classNames(styles.tooltip, hoveredIndex > model.pointCount * 0.55 && styles.tooltipLeft)}
                style={cssVariables({ '--x': `${model.xPercent(hoveredIndex)}%` })}
              >
                <span className={styles.tooltipTitle}>
                  {model.label(hoveredIndex)}
                  {forecastFromIndex !== undefined && hoveredIndex >= forecastFromIndex ? ' · forecast' : ''}
                </span>
                {hoveredSeries.map((entry) => (
                  <span key={entry.name} className={styles.tooltipRow}>
                    <span className={styles.tooltipName}>
                      <span className={styles.tooltipDot} style={cssVariables({ '--series-color': paletteColorValue(entry.color) })} />
                      {entry.name}
                    </span>
                    <span>{model.formatValue(entry.values[hoveredIndex] ?? null)}</span>
                  </span>
                ))}
              </div>
            </>
          ) : null}

          <div className={styles.hoverTargets}>
            {Array.from({ length: model.pointCount }, (_, index) => (
              <div key={index} className={styles.hoverTarget} onMouseEnter={() => setHoveredIndex(index)} />
            ))}
          </div>
        </div>

        <div />
        <div className={styles.xAxis} aria-hidden="true">
          {model.xAxisLabels().map((label, index) => (
            <span key={index} className={styles.xLabel}>
              {label}
            </span>
          ))}
        </div>
      </div>
      <AiInsight>{insight}</AiInsight>
    </div>
  );
}
