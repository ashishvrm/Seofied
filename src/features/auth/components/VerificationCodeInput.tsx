'use client';

import { classNames } from '@/lib/ui/classNames';
import styles from './VerificationCodeInput.module.scss';

export const VERIFICATION_CODE_LENGTH = 6;

/** Six digit boxes backed by one invisible input, so typing, pasting and autofill all work. */
export function VerificationCodeInput({ code, onChange, disabled }: { code: string; onChange: (code: string) => void; disabled?: boolean }) {
  const activeIndex = Math.min(code.length, VERIFICATION_CODE_LENGTH - 1);
  return (
    <div className={styles.boxes}>
      {Array.from({ length: VERIFICATION_CODE_LENGTH }, (_, index) => (
        <span key={index} className={classNames(styles.box, index === activeIndex && styles.active)} aria-hidden="true">
          {code[index] ?? ''}
        </span>
      ))}
      <input
        className={styles.input}
        value={code}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, VERIFICATION_CODE_LENGTH))}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Verification code"
        disabled={disabled}
        autoFocus
      />
    </div>
  );
}
