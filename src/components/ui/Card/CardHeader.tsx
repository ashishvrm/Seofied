import type { ReactNode } from 'react';
import { CardTitle } from '../Typography/Typography';
import styles from './CardHeader.module.scss';

type CardHeaderProps = {
  title: string;
  /** The light 24px takeaway under the title ("Ahead on content…"). */
  headline?: ReactNode;
  /** Supporting sentence under the headline. */
  description?: ReactNode;
  /** A link or control at the top right. */
  action?: ReactNode;
};

/** The standard top of an analytics card: title, takeaway headline and an optional action. */
export function CardHeader({ title, headline, description, action }: CardHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.titleRow}>
        <CardTitle>{title}</CardTitle>
        {action}
      </div>
      {headline ? <p className={styles.headline}>{headline}</p> : null}
      {description ? <p className={styles.description}>{description}</p> : null}
    </div>
  );
}
