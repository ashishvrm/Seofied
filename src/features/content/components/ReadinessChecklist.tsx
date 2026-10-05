import type { ReadinessCheck } from '@/domain/content/ContentReadinessAnalyzer';
import { classNames } from '@/lib/ui/classNames';
import styles from './ReadinessChecklist.module.scss';

/** The readiness checks, ticked as the draft passes them. */
export function ReadinessChecklist({ checks }: { checks: readonly ReadinessCheck[] }) {
  return (
    <ul className={styles.list}>
      {checks.map((check) => (
        <li key={check.label} className={styles.check}>
          <span className={classNames(styles.mark, check.passed && styles.passed)} aria-hidden="true">
            {check.passed ? '✓' : ''}
          </span>
          <span className={check.passed ? undefined : styles.pending}>{check.label}</span>
          <span className={styles.status}>{check.passed ? '(done)' : '(to do)'}</span>
        </li>
      ))}
    </ul>
  );
}
