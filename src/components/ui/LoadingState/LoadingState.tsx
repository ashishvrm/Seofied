import { classNames } from '@/lib/ui/classNames';
import styles from './LoadingState.module.scss';

/** A quiet "Loading…" message, full screen or inside a section. */
export function LoadingState({ message = 'Loading…', fullScreen = false }: { message?: string; fullScreen?: boolean }) {
  return (
    <div className={classNames(styles.loading, fullScreen && styles.fullScreen)} role="status" aria-live="polite">
      {message}
    </div>
  );
}
