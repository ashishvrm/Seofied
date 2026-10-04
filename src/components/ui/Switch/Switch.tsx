import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './Switch.module.scss';

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label; when omitted, pass `ariaLabel`. */
  children?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
};

/** An on/off toggle (the design's 36×22 pill switch). */
export function Switch({ checked, onChange, children, ariaLabel, disabled, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={classNames(styles.switch, className)}
      onClick={() => onChange(!checked)}
    >
      <span className={classNames(styles.track, checked && styles.on)}>
        <span className={styles.knob} />
      </span>
      {children}
    </button>
  );
}
