import { ProgressBar } from '@/components/ui';
import { classNames } from '@/lib/ui/classNames';
import { measurePasswordStrength } from '../passwordStrength';
import styles from './PasswordStrengthMeter.module.scss';

/** Live feedback on how strong a new password is. */
export function PasswordStrengthMeter({ password }: { password: string }) {
  const strength = measurePasswordStrength(password);
  const isWeak = strength.score < 2;
  return (
    <div className={styles.meter}>
      <ProgressBar
        value={(strength.score / 4) * 100}
        color={isWeak ? 'danger' : 'ink'}
        thickness="thin"
        track="tint"
        label="Password strength"
        className={styles.bar}
      />
      <span className={classNames(styles.label, isWeak && styles.weak)}>{strength.label}</span>
    </div>
  );
}
