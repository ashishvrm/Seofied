import { Text } from '@/components/ui';
import type { ContentItem } from '@/domain/content/contentItem';
import { formatNumber } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './EditorPanels.module.scss';

/** The brief beside the draft: keyword, outline and the questions to answer. */
export function BriefPanel({ item }: { item: ContentItem }) {
  return (
    <aside className={classNames(styles.panel, styles.start)} aria-label="Brief">
      <Text variant="eyebrow">Brief</Text>
      <section className={styles.section}>
        <Text variant="label">Main keyword</Text>
        <span className={styles.keyword}>{item.targetKeyword || 'Not set'}</span>
      </section>
      <section className={styles.section}>
        <Text variant="label">Outline</Text>
        {item.briefOutline.length ? (
          item.briefOutline.map((heading, index) => (
            <span key={heading} className={styles.outlineItem}>
              {index + 1} · {heading}
            </span>
          ))
        ) : (
          <Text variant="caption">No outline yet — build the brief from the board.</Text>
        )}
      </section>
      {item.briefQuestions.length ? (
        <section className={styles.section}>
          <Text variant="label">Questions to answer</Text>
          {item.briefQuestions.map((question) => (
            <span key={question} className={styles.question}>
              {question}
            </span>
          ))}
        </section>
      ) : null}
      <Text variant="caption">{`Aim for ~${formatNumber(item.targetWordCount)} words`}</Text>
    </aside>
  );
}
