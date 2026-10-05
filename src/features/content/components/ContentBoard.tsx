'use client';

import { Avatar, Badge, StatusDot } from '@/components/ui';
import type { ContentPipeline } from '@/domain/content/ContentPipeline';
import { CONTENT_STAGES, topicColor, type ContentItem } from '@/domain/content/contentItem';
import { formatShortDate } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import { readinessColor } from '../readinessColor';
import styles from './ContentBoard.module.scss';

type ContentBoardProps = {
  pipeline: ContentPipeline;
  selectedId: string | null;
  onSelect: (item: ContentItem) => void;
};

/** One column per pipeline stage; click a card to open it below. */
export function ContentBoard({ pipeline, selectedId, onSelect }: ContentBoardProps) {
  return (
    <div className={styles.board}>
      {CONTENT_STAGES.map(({ stage, label, color }) => {
        const items = pipeline.inStage(stage);
        return (
          <section key={stage} className={styles.column} style={cssVariables({ '--stage-color': paletteColorValue(color) })} aria-label={label}>
            <header className={styles.columnHeader}>
              <span className={styles.columnName}>
                <StatusDot color={color} size="sm" />
                {label}
              </span>
              <span className={styles.columnCount}>{items.length}</span>
            </header>
            <div className={styles.columnRule} />
            {items.map((item) => (
              <ContentCard key={item.id} item={item} isSelected={item.id === selectedId} onSelect={onSelect} />
            ))}
            {items.length === 0 ? <p className={styles.empty}>Nothing here</p> : null}
          </section>
        );
      })}
    </div>
  );
}

function ContentCard({ item, isSelected, onSelect }: { item: ContentItem; isSelected: boolean; onSelect: (item: ContentItem) => void }) {
  return (
    <button type="button" className={classNames(styles.card, isSelected && styles.selected)} onClick={() => onSelect(item)} aria-pressed={isSelected}>
      {item.topic ? <Badge color={topicColor(item.topic)}>{item.topic}</Badge> : null}
      <span className={styles.title}>{item.title}</span>
      <span className={styles.source}>{item.source}</span>
      <span className={styles.footer}>
        <span className={styles.owner}>
          {item.ownerName ? <Avatar name={item.ownerName} size="sm" /> : null}
          {item.stage === 'published' ? 'Done' : item.dueDate ? formatShortDate(item.dueDate) : 'No date'}
        </span>
        {item.readinessScore ? (
          <span className={styles.score} style={cssVariables({ '--score-color': paletteColorValue(readinessColor(item.readinessScore)) })}>
            Score {item.readinessScore}
          </span>
        ) : null}
      </span>
    </button>
  );
}
