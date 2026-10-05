import { StatusDot } from '@/components/ui';
import type { TopicSummary } from '@/domain/content/ContentPipeline';
import { classNames } from '@/lib/ui/classNames';
import styles from './TopicFilter.module.scss';

type TopicFilterProps = { topics: readonly TopicSummary[]; selected: string | null; onChange: (topic: string | null) => void };

/** Topic chips that narrow the board and calendar; click the selected one (or Clear) to show all. */
export function TopicFilter({ topics, selected, onChange }: TopicFilterProps) {
  return (
    <div className={styles.filter} role="group" aria-label="Filter by topic">
      <span className={styles.label}>Topics</span>
      {topics.map(({ topic, count, color }) => (
        <button
          key={topic}
          type="button"
          aria-pressed={topic === selected}
          className={classNames(styles.chip, topic === selected && styles.selected)}
          onClick={() => onChange(topic === selected ? null : topic)}
        >
          <StatusDot color={color} size="sm" />
          {topic}
          <span className={styles.count}>{count}</span>
        </button>
      ))}
      {selected ? (
        <button type="button" className={styles.clear} onClick={() => onChange(null)}>
          Clear ×
        </button>
      ) : null}
    </div>
  );
}
