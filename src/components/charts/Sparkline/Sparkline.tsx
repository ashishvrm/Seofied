import { classNames } from '@/lib/ui/classNames';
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

/** A tiny trend line (no axes). `dashed` is the portfolio style; `solid` is used in tables. */
export function Sparkline({ values, variant = 'dashed', label, className }: { values: readonly number[]; variant?: 'dashed' | 'solid'; label: string; className?: string }) {
  if (values.length < 2) return <span className={classNames(styles.empty, className)}>—</span>;
  return (
    <svg className={classNames(styles.sparkline, className)} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <polyline className={classNames(styles.line, styles[variant])} points={sparklinePoints(values)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
