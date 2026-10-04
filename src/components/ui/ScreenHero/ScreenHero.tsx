import type { ReactNode } from 'react';
import { Card } from '../Card/Card';
import styles from './ScreenHero.module.scss';

type ScreenHeroProps = {
  /** The screen name ("Tasks"). */
  eyebrow: string;
  /** Muted context next to it ("Everything to do for Halcyon Health"). */
  context?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Controls under the description (filters, primary action). */
  children?: ReactNode;
  grow?: number;
  basis?: number;
};

/** The large card that opens a screen: what it is, the headline takeaway and the main controls. */
export function ScreenHero({ eyebrow, context, title, description, children, grow = 1.4, basis = 480 }: ScreenHeroProps) {
  return (
    <Card padding="hero" grow={grow} basis={basis} className={styles.hero}>
      <div className={styles.eyebrowRow}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        {context ? <span className={styles.context}>{context}</span> : null}
      </div>
      <h1 className={styles.title}>{title}</h1>
      {description ? <p className={styles.description}>{description}</p> : null}
      {children}
    </Card>
  );
}
