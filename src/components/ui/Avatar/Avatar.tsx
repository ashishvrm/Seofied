import { initialsFor } from '@/domain/workspace/session';
import { classNames } from '@/lib/ui/classNames';
import styles from './Avatar.module.scss';

/** A person's initials in a circle. */
export function Avatar({ name, size = 'md', tone = 'tint' }: { name: string; size?: 'sm' | 'md'; tone?: 'tint' | 'strong' }) {
  return (
    <span className={classNames(styles.avatar, styles[size], styles[tone])} title={name} aria-label={name}>
      {name === 'Dev team' ? 'DV' : initialsFor(name)}
    </span>
  );
}
