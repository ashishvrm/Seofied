import type { ReactNode } from 'react';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import { classNames } from '@/lib/ui/classNames';
import styles from './FunnelChart.module.scss';

export type FunnelChartStage = {
  name: string;
  /** Null when the stage has no data. */
  value: number | null;
  displayValue: string;
  /** Under the stage name ("Search impressions + Profile views"). */
  detail?: string;
  /** "12.4% of the stage before". */
  conversionLabel?: string;
  /** Shown at the end of the row (a change badge). */
  trailing?: ReactNode;
  color: PaletteColor;
  /** Draws attention to the step that loses the most people. */
  isBiggestDrop?: boolean;
};

const MIN_WIDTH_PERCENT = 14;

/**
 * Stages as centred bars that narrow down the funnel. Funnels often span thousands to millions,
 * so widths follow a log scale (with a floor) to keep every stage visible; the numbers are exact.
 */
export function FunnelChart({ stages, label }: { stages: readonly FunnelChartStage[]; label: string }) {
  const values = stages.map((stage) => stage.value ?? 0).filter((value) => value > 0);
  const largest = Math.log10(Math.max(...values, 10));
  const smallest = Math.log10(Math.max(Math.min(...values, largest), 1));
  const widthOf = (value: number | null) => {
    if (!value || value <= 0) return MIN_WIDTH_PERCENT;
    const span = largest - smallest || 1;
    return MIN_WIDTH_PERCENT + ((Math.log10(value) - smallest) / span) * (100 - MIN_WIDTH_PERCENT);
  };
  return (
    <ol className={styles.funnel} aria-label={label}>
      {stages.map((stage, index) => (
        <li key={`${stage.name}-${index}`} className={styles.stage}>
          {stage.conversionLabel ? (
            <div className={classNames(styles.step, stage.isBiggestDrop && styles.biggestDrop)}>
              <span className={styles.stepArrow} aria-hidden="true">
                ↓
              </span>
              {stage.conversionLabel}
              {stage.isBiggestDrop ? <span className={styles.dropTag}>Biggest drop-off</span> : null}
            </div>
          ) : null}
          <div className={styles.row}>
            <div className={styles.label}>
              <span className={styles.name}>{stage.name}</span>
              {stage.detail ? <span className={styles.detail}>{stage.detail}</span> : null}
            </div>
            <div className={styles.barTrack}>
              <span
                className={classNames(styles.bar, stage.value === null && styles.empty)}
                style={cssVariables({ '--bar-width': `${widthOf(stage.value)}%`, '--bar-color': paletteColorValue(stage.color) })}
              >
                <span className={styles.value}>{stage.displayValue}</span>
              </span>
            </div>
            <div className={styles.trailing}>{stage.trailing}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
