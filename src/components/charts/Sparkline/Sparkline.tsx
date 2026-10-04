import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './Sparkline.module.scss';

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 28;
const VERTICAL_PADDING = 3;

/** Converts values to SVG polyline points scaled into the view box. */
export function sparklinePoints(values: readonly number[]): string {
  const minimum = Math.min(...values);
  const range = Math.max(...values) - minimum || 1;
  const lastIndex = Math.max(values.length - 1, 1);
  return values
    .map((value, index) => {
      const x = (index / lastIndex) * VIEW_WIDTH;
      const y = VERTICAL_PADDING + (1 - (value - minimum) / range) * (VIEW_HEIGHT - 2 * VERTICAL_PADDING);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

type SparklineProps = {
  values: readonly number[];
  label: string;
  /** `dashed`: portfolio rows. `solid`: tables. `filled`: KPI tiles (line plus shaded area). */
  variant?: 'dashed' | 'solid' | 'filled';
  color?: PaletteColor;
  className?: string;
};

/** A tiny trend line with no axes. */
export function Sparkline({ values, label, variant = 'dashed', color, className }: SparklineProps) {
  if (values.length < 2) return <span className={classNames(styles.empty, className)}>—</span>;
  const points = sparklinePoints(values);
  return (
    <svg
      className={classNames(styles.sparkline, styles[`size-${variant}`], className)}
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      style={color ? cssVariables({ '--sparkline-color': paletteColorValue(color) }) : undefined}
    >
      {variant === 'filled' ? <polygon className={styles.area} points={`${points} ${VIEW_WIDTH},${VIEW_HEIGHT} 0,${VIEW_HEIGHT}`} /> : null}
      <polyline className={classNames(styles.line, styles[variant])} points={points} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
