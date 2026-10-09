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
  /** Compact controls pinned to the card's top-right corner (e.g. the reporting period). */
  actions?: ReactNode;
  /** A score or illustration shown beside the text (e.g. a health ring). */
  visual?: ReactNode;
  grow?: number;
  basis?: number;
};

/** The large card that opens a screen: what it is, the headline takeaway and the main controls. */
export function ScreenHero({ eyebrow, context, title, description, children, actions, visual, grow = 1.4, basis = 480 }: ScreenHeroProps) {
  const text = (
    <>
      <div className={styles.topRow}>
        <div className={styles.eyebrowRow}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          {context ? <span className={styles.context}>{context}</span> : null}
        </div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
      <h1 className={styles.title}>{title}</h1>
      {description ? <p className={styles.description}>{description}</p> : null}
      {children}
    </>
  );
  return (
    <Card padding="hero" grow={grow} basis={basis} className={styles.hero}>
      {visual ? (
        <div className={styles.withVisual}>
          {visual}
          <div className={styles.text}>{text}</div>
        </div>
      ) : (
        text
      )}
    </Card>
  );
}
