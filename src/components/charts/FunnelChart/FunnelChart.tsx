'use client';

import type { ReactNode } from 'react';
import { ScrollRegion } from '@/components/ui/ScrollRegion/ScrollRegion';
import { cssVariables } from '@/lib/ui/cssVariables';
import { classNames } from '@/lib/ui/classNames';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import type { FunnelOrientation } from '@/domain/funnels/funnel';
import styles from './FunnelChart.module.scss';

export type FunnelChartStage = {
  name: string;
  /** Null when the stage has no data. */
  value: number | null;
  displayValue: string;
  /** Under the stage name ("Search impressions + Profile views"). */
  detail?: string;
  /** "12.4% of awareness". */
  conversionLabel?: string;
  /** A change badge for the period. */
  trailing?: ReactNode;
  color: PaletteColor;
  /** Draws attention to the step that loses the most people. */
  isBiggestDrop?: boolean;
};

type FunnelChartProps = {
  stages: readonly FunnelChartStage[];
  label: string;
  orientation?: FunnelOrientation;
  /** Formats a drop-off count ("2.1K") under the horizontal view. */
  formatCount?: (value: number) => string;
};

const MIN_SHARE = 0.16;
const VERTICAL_ROW = 84;
const VERTICAL_WIDTH = 360;
const HORIZONTAL_COLUMN = 200;
const HORIZONTAL_HEIGHT = 220;
/** Rough width of one uppercase label character at the segment label's size, for fitting labels. */
const LABEL_CHARACTER_WIDTH = 8.4;
const LABEL_PADDING = 16;

/**
 * Funnels span thousands to millions, so sizes follow a log scale with a floor: every stage stays
 * visible and later stages are always narrower. The numbers printed are exact.
 */
export function stageShares(values: readonly (number | null)[]): number[] {
  const present = values.filter((value): value is number => value !== null && value > 0);
  if (!present.length) return values.map(() => MIN_SHARE);
  const largest = Math.log10(Math.max(...present, 10));
  const smallest = Math.log10(Math.max(Math.min(...present), 1));
  const span = largest - smallest || 1;
  return values.map((value) => (value && value > 0 ? MIN_SHARE + ((Math.log10(value) - smallest) / span) * (1 - MIN_SHARE) : MIN_SHARE));
}

/** A funnel in either layout: stacked cards beside a funnel shape, or columns with a flowing area and drop-off. */
export function FunnelChart({ stages, label, orientation = 'vertical', formatCount = String }: FunnelChartProps) {
  const shares = stageShares(stages.map((stage) => stage.value));
  return orientation === 'vertical' ? (
    <VerticalFunnel stages={stages} shares={shares} label={label} />
  ) : (
    <HorizontalFunnel stages={stages} shares={shares} label={label} formatCount={formatCount} />
  );
}

function VerticalFunnel({ stages, shares, label }: { stages: readonly FunnelChartStage[]; shares: number[]; label: string }) {
  const height = stages.length * VERTICAL_ROW;
  const widthAt = (index: number) => VERTICAL_WIDTH * (shares[index] ?? shares.at(-1) ?? MIN_SHARE);
  return (
    <div className={styles.vertical}>
      <ol className={styles.cards} aria-label={label}>
        {stages.map((stage, index) => (
          <li
            key={`${stage.name}-${index}`}
            className={classNames(styles.card, stage.isBiggestDrop && styles.biggestDrop)}
            style={cssVariables({ '--stage-color': paletteColorValue(stage.color) })}
          >
            <span className={styles.step} aria-hidden="true">
              {index + 1}
            </span>
            <span className={styles.cardText}>
              <span className={styles.cardName}>{stage.name}</span>
              {stage.detail ? <span className={styles.cardDetail}>{stage.detail}</span> : null}
              {stage.conversionLabel ? (
                <span className={styles.cardConversion}>
                  {stage.conversionLabel}
                  {stage.isBiggestDrop ? <span className={styles.dropTag}>Biggest drop-off</span> : null}
                </span>
              ) : null}
            </span>
            <span className={styles.cardNumbers}>
              <span className={styles.cardValue}>{stage.displayValue}</span>
              {stage.trailing}
            </span>
          </li>
        ))}
      </ol>
      <svg
        className={styles.shape}
        viewBox={`0 0 ${VERTICAL_WIDTH} ${height}`}
        role="img"
        aria-label={`${label}: ${stages.map((stage) => `${stage.name} ${stage.displayValue}`).join(', ')}`}
      >
        {stages.map((stage, index) => {
          const top = widthAt(index);
          const bottom = index === stages.length - 1 ? top * 0.62 : widthAt(index + 1);
          const y = index * VERTICAL_ROW;
          const inset = 3;
          const points = [
            [(VERTICAL_WIDTH - top) / 2, y + inset],
            [(VERTICAL_WIDTH + top) / 2, y + inset],
            [(VERTICAL_WIDTH + bottom) / 2, y + VERTICAL_ROW - inset],
            [(VERTICAL_WIDTH - bottom) / 2, y + VERTICAL_ROW - inset],
          ];
          return (
            <g key={`${stage.name}-${index}`} className={styles.segment} style={cssVariables({ '--stage-color': paletteColorValue(stage.color) })}>
              <polygon points={points.map((point) => point.join(',')).join(' ')} className={stage.value === null ? styles.emptySegment : undefined} />
              <text x={VERTICAL_WIDTH / 2} y={y + VERTICAL_ROW / 2} className={styles.segmentLabel} dominantBaseline="middle" textAnchor="middle">
                {/* A name wider than the segment at its middle shows the stage number, matching the card beside it. */}
                {labelFits(stage.name, (top + bottom) / 2) ? stage.name : index + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function HorizontalFunnel({
  stages,
  shares,
  label,
  formatCount,
}: {
  stages: readonly FunnelChartStage[];
  shares: number[];
  label: string;
  formatCount: (value: number) => string;
}) {
  const width = stages.length * HORIZONTAL_COLUMN;
  const topOf = (index: number) => HORIZONTAL_HEIGHT * (1 - (shares[index] ?? MIN_SHARE));
  /** People lost between a stage and the next; negative when the next stage counts more (different people). */
  const dropOffAfter = (index: number) => {
    const stage = stages[index];
    const next = stages[index + 1];
    return next && stage.value !== null && next.value !== null ? stage.value - next.value : null;
  };
  return (
    <ScrollRegion className={styles.horizontal} style={cssVariables({ '--columns': stages.length })} label={label}>
      <ol className={styles.columns} aria-label={label}>
        {stages.map((stage, index) => (
          <li key={`${stage.name}-${index}`} className={classNames(styles.column, stage.isBiggestDrop && styles.biggestDrop)}>
            <span className={styles.columnName}>{stage.name}</span>
            <span className={styles.columnNumbers}>
              <span className={styles.columnValue}>{stage.displayValue}</span>
              {stage.trailing}
            </span>
            <span className={styles.columnConversion}>{stage.conversionLabel ?? ''}</span>
          </li>
        ))}
      </ol>
      <svg className={styles.area} viewBox={`0 0 ${width} ${HORIZONTAL_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
        {stages.map((stage, index) => {
          const x = index * HORIZONTAL_COLUMN;
          const from = topOf(index);
          const to = index === stages.length - 1 ? from : topOf(index + 1);
          return (
            <polygon
              key={`${stage.name}-${index}`}
              className={classNames(styles.areaSegment, stage.value === null && styles.emptySegment)}
              style={cssVariables({ '--stage-color': paletteColorValue(stage.color) })}
              points={`${x},${from} ${x + HORIZONTAL_COLUMN},${to} ${x + HORIZONTAL_COLUMN},${HORIZONTAL_HEIGHT} ${x},${HORIZONTAL_HEIGHT}`}
            />
          );
        })}
      </svg>
      <ul className={styles.columns} aria-label="Drop-off between stages">
        {stages.map((stage, index) => {
          const dropOff = dropOffAfter(index);
          return (
            <li key={`${stage.name}-${index}`} className={styles.dropOff}>
              {dropOff !== null ? (
                <>
                  <span className={styles.dropOffLabel}>Drop-off</span>
                  {dropOff >= 0 ? (
                    <span className={styles.dropOffValue}>{formatCount(dropOff)}</span>
                  ) : (
                    <span className={styles.dropOffValue} title="The next stage counts different people, so there's no drop-off to show.">
                      —
                    </span>
                  )}
                </>
              ) : null}
            </li>
          );
        })}
      </ul>
    </ScrollRegion>
  );
}

function labelFits(name: string, segmentWidth: number): boolean {
  return name.length * LABEL_CHARACTER_WIDTH + LABEL_PADDING <= segmentWidth;
}
