import type { SelectHTMLAttributes } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Form.module.scss';

export type SelectOption<TValue extends string> = { value: TValue; label: string };

type SelectProps<TValue extends string> = {
  options: readonly SelectOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  size?: 'sm' | 'md';
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange' | 'size'>;

/** A native dropdown in the design's pill style. */
export function Select<TValue extends string>({ options, value, onChange, size = 'md', className, ...selectProps }: SelectProps<TValue>) {
  return (
    <select
      className={classNames(styles.select, styles[`select-${size}`], className)}
      value={value}
      onChange={(event) => onChange(event.target.value as TValue)}
      {...selectProps}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
