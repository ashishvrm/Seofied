import type { ReactNode } from 'react';
import { classNames } from '@/lib/ui/classNames';
import styles from './AuthCard.module.scss';

type AuthCardProps = {
  eyebrow: string;
  /** Action at the top right (e.g. "Cancel"). */
  headerAction?: ReactNode;
  title: ReactNode;
  footer?: ReactNode;
  width?: 'narrow' | 'wide';
  children: ReactNode;
};

/** The centred card used by the invite and two-step verification screens. */
export function AuthCard({ eyebrow, headerAction, title, footer, width = 'narrow', children }: AuthCardProps) {
  return (
    <main className={styles.backdrop}>
      <section className={classNames(styles.card, styles[width])}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          {headerAction}
        </div>
        <h1 className={styles.title}>{title}</h1>
        {children}
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </section>
    </main>
  );
}
