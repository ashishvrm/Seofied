import { cssVariables } from '@/lib/ui/cssVariables';
import { classNames } from '@/lib/ui/classNames';
import { paletteColorValue, type PaletteColor } from '@/lib/ui/paletteColor';
import styles from './ChartLegend.module.scss';

export type LegendEntry = { name: string; color: PaletteColor; marker: 'line' | 'dashedLine' | 'dot' };

/** Clickable series names: clicking hides or shows that series. */
export function ChartLegend({
  entries,
  isHidden,
  onToggle,
}: {
  entries: LegendEntry[];
  isHidden: (name: string) => boolean;
  onToggle: (name: string) => void;
}) {
  return (
    <div className={styles.legend}>
      {entries.map((entry) => (
        <button
          key={entry.name}
          type="button"
          className={classNames(styles.entry, isHidden(entry.name) && styles.hidden)}
          onClick={() => onToggle(entry.name)}
          aria-pressed={!isHidden(entry.name)}
          style={cssVariables({ '--series-color': paletteColorValue(entry.color) })}
        >
          <span className={styles[entry.marker]} aria-hidden="true" />
          {entry.name}
        </button>
      ))}
    </div>
  );
}
