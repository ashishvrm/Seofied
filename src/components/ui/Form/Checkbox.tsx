import styles from './Form.module.scss';

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Read by screen readers; the checkbox usually sits beside its visible label. */
  label: string;
  disabled?: boolean;
};

/** A square check box for picking rows (bulk actions, exports). */
export function Checkbox({ checked, onChange, label, disabled }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      className={styles.checkbox}
      checked={checked}
      aria-label={label}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}
