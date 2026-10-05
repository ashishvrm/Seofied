import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Form.module.scss';

type TextAreaProps = { invalid?: boolean } & TextareaHTMLAttributes<HTMLTextAreaElement>;

/** A multi-line input matching TextInput (lists, notes, pasted keywords). */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ invalid, className, ...textAreaProps }, ref) {
  return (
    <textarea
      ref={ref}
      className={classNames(styles.input, styles.area, invalid && styles.invalid, className)}
      aria-invalid={invalid || undefined}
      {...textAreaProps}
    />
  );
});
