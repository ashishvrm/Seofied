import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './ProgressBar.module.scss';

type ProgressBarProps = {
  /** 0–100. */
  value: number;
  color?: PaletteColor;
  thickness?: 'thin' | 'regular' | 'thick' | 'heavy';
  track?: 'tint' | 'muted';
  label?: string;
  className?: string;
};

/** A horizontal fill bar for progress, scores and shares. */
export function ProgressBar({ value, color = 'ink', thickness = 'regular', track = 'muted', label, className }: ProgressBarProps) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <span
      className={classNames(styles.track, styles[thickness], styles[`track-${track}`], className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-label={label}
      style={cssVariables({ '--progress': `${percent}%`, '--progress-color': paletteColorValue(color) })}
    >
      <span className={styles.fill} />
    </span>
  );
}
