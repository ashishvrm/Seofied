import type { ReactNode } from 'react';
import { Sparkline } from '@/components/charts/Sparkline/Sparkline';
import { DeltaBadge } from '@/components/ui/DeltaBadge/DeltaBadge';
import { formatMetric, type MetricFormat } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import styles from './KpiTile.module.scss';

type KpiTileProps = {
  label: string;
  value: number;
  format: MetricFormat;
  /** Null when there is no earlier period to compare with. */
  change: number | null;
  changeSuffix?: string;
  lowerIsBetter?: boolean;
  note: string;
  /** Longer explanation shown on hover. */
  explanation?: string;
  trend: readonly number[];
  color: PaletteColor;
};

/** A headline number with its change, a filled trend line and a short note. */
export function KpiTile({ label, value, format, change, changeSuffix = '', lowerIsBetter, note, explanation, trend, color }: KpiTileProps) {
  return (
    <div className={styles.tile} title={explanation}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <DeltaBadge value={change} suffix={changeSuffix} lowerIsBetter={lowerIsBetter} className={styles.delta} />
      </div>
      <div className={styles.body}>
        <span className={styles.value}>{formatMetric(value, format)}</span>
        <Sparkline values={trend} variant="filled" color={color} label={`${label} trend`} className={styles.trend} />
      </div>
      <span className={styles.note}>{note}</span>
    </div>
  );
}

/** Headline KpiTiles side by side, wrapping on narrow screens. */
export function KpiTileGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
