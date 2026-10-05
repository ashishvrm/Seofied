import { formatNumber } from '@/lib/format/formatters';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './StackedBar.module.scss';

export type StackedBarSegment = { label: string; value: number; color: PaletteColor };

/** One bar split into proportional segments, with a legend underneath (e.g. keywords by position band). */
export function StackedBar({ segments, label, valueSuffix = '' }: { segments: readonly StackedBarSegment[]; label: string; valueSuffix?: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  return (
    <div className={styles.wrapper}>
      <div
        className={styles.bar}
        role="img"
        aria-label={`${label}: ${segments.map((segment) => `${segment.label} ${formatNumber(segment.value)}${valueSuffix}`).join(', ')}`}
      >
        {segments.map((segment) => (
          <span
            key={segment.label}
            className={styles.segment}
            style={cssVariables({ '--segment-share': `${(segment.value / total) * 100}%`, '--segment-color': paletteColorValue(segment.color) })}
          />
        ))}
      </div>
      <div className={styles.legend} aria-hidden="true">
        {segments.map((segment) => (
          <span key={segment.label} className={styles.legendItem} style={cssVariables({ '--segment-color': paletteColorValue(segment.color) })}>
            <span className={styles.swatch} />
            <span>{segment.label}</span>
            <span className={styles.count}>
              {formatNumber(segment.value)}
              {valueSuffix}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
