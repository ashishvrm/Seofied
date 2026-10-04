import type { ReactNode } from 'react';
import { BrandMark } from '../BrandMark/BrandMark';
import styles from './AiInsight.module.scss';

/** Seofied's plain-language explanation of a chart or section ("what this means"). */
export function AiInsight({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div className={styles.insight}>
      <BrandMark size="xs" />
      <span>{children}</span>
    </div>
  );
}
