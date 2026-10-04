import { classNames } from '@/lib/ui/classNames';
import styles from './SegmentedControl.module.scss';

type Option<TValue extends string> = { value: TValue; label: string };

type SegmentedControlProps<TValue extends string> = {
  options: readonly Option<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  label: string;
};

/** A row of mutually exclusive options in one pill (e.g. 7D · 30D · 90D · 12M). */
export function SegmentedControl<TValue extends string>({ options, value, onChange, label }: SegmentedControlProps<TValue>) {
  return (
    <div className={styles.control} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={classNames(styles.option, option.value === value && styles.selected)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
