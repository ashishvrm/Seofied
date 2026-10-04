import { classNames } from '@/lib/ui/classNames';
import styles from './BrandMark.module.scss';

/** The round "s" mark that stands for Seofied and its AI (sidebar, Copilot, AI notes). */
export function BrandMark({ size = 'md', className }: { size?: 'xs' | 'sm' | 'md'; className?: string }) {
  return (
    <span className={classNames(styles.mark, styles[size], className)} aria-hidden="true">
      s
    </span>
  );
}
