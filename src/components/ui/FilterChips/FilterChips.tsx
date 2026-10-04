import { classNames } from '@/lib/ui/classNames';
import styles from './FilterChips.module.scss';

type FilterChipsProps<TValue extends string> = {
  options: readonly { value: TValue; label: string; count?: number }[];
  value: TValue;
  onChange: (value: TValue) => void;
  label: string;
};

/** A row of pill filters where one is selected (All · Mine · Dev team). */
export function FilterChips<TValue extends string>({ options, value, onChange, label }: FilterChipsProps<TValue>) {
  return (
    <div className={styles.chips} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={classNames(styles.chip, option.value === value && styles.selected)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined ? <span className={styles.count}>{option.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
