import { forwardRef, type InputHTMLAttributes } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Form.module.scss';

export type TextInputAppearance = 'box' | 'pill';

type TextInputProps = { appearance?: TextInputAppearance; invalid?: boolean } & InputHTMLAttributes<HTMLInputElement>;

/** A text input: `box` for forms (52px, rounded), `pill` for search and inline entry (40px). */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput({ appearance = 'box', invalid, className, ...inputProps }, ref) {
  return (
    <input
      ref={ref}
      className={classNames(styles.input, styles[appearance], invalid && styles.invalid, className)}
      aria-invalid={invalid || undefined}
      {...inputProps}
    />
  );
});
