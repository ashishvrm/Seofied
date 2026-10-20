import { useId, type ReactNode } from 'react';
import styles from './Form.module.scss';

type FieldProps = {
  label: string;
  hint?: ReactNode;
  /**
   * For controls made of several parts (a TagInput's tags and remove buttons): the label names the
   * group instead of wrapping it, because a wrapping label would forward clicks to the first button.
   */
  isGroup?: boolean;
  children: ReactNode;
};

/** A form control with its label above it (and an optional hint below). */
export function Field({ label, hint, isGroup = false, children }: FieldProps) {
  const labelId = useId();
  const content = (
    <>
      <span className={styles.label} id={isGroup ? labelId : undefined}>
        {label}
      </span>
      {children}
      {hint ? <span className={styles.hint}>{hint}</span> : null}
    </>
  );
  return isGroup ? (
    <div className={styles.field} role="group" aria-labelledby={labelId}>
      {content}
    </div>
  ) : (
    <label className={styles.field}>{content}</label>
  );
}

/** A plain-language form error, announced to screen readers. */
export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p className={styles.error} role="alert">
      {children}
    </p>
  );
}
