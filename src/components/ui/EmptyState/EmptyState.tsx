import { classNames } from '@/lib/ui/classNames';
import { Button } from '../Button/Button';
import styles from './EmptyState.module.scss';

type EmptyStateProps = { message: string; tone?: 'neutral' | 'error'; actionLabel?: string; onAction?: () => void };

/** A quiet message for sections with nothing to show yet, or that failed to load. */
export function EmptyState({ message, tone = 'neutral', actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className={classNames(styles.empty, tone === 'error' && styles.error)} role={tone === 'error' ? 'alert' : undefined}>
      <p className={styles.message}>{message}</p>
      {actionLabel && onAction ? (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
