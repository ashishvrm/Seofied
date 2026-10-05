'use client';

import { useState } from 'react';
import { Button, Card } from '@/components/ui';
import type { ContentPipeline } from '@/domain/content/ContentPipeline';
import { topicColor, type ContentItem } from '@/domain/content/contentItem';
import { classNames } from '@/lib/ui/classNames';
import { cssVariables } from '@/lib/ui/cssVariables';
import { paletteColorValue } from '@/lib/ui/paletteColor';
import styles from './ContentCalendar.module.scss';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const monthTitle = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

type ContentCalendarProps = {
  pipeline: ContentPipeline;
  selectedId: string | null;
  onSelect: (item: ContentItem) => void;
};

/** Due dates on a month grid, colored by topic. */
export function ContentCalendar({ pipeline, selectedId, onSelect }: ContentCalendarProps) {
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const shiftMonth = (offset: number) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  const weeks = pipeline.calendarMonth(month.getFullYear(), month.getMonth());

  return (
    <Card>
      <div className={styles.header}>
        <div>
          <span className={styles.month}>{monthTitle.format(month)}</span>
          <span className={styles.hint}>Due dates · colored by topic · click a piece to open it</span>
        </div>
        <div className={styles.navigation}>
          <Button size="sm" variant="ghost" onClick={() => shiftMonth(-1)} aria-label="Previous month">
            ←
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
            Today
          </Button>
          <Button size="sm" variant="ghost" onClick={() => shiftMonth(1)} aria-label="Next month">
            →
          </Button>
        </div>
      </div>
      <div className={styles.grid} role="grid" aria-label={`Content due in ${monthTitle.format(month)}`}>
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className={styles.weekday} role="columnheader">
            {weekday}
          </span>
        ))}
        {weeks.flat().map((day) => (
          <div key={day.date.toISOString()} className={classNames(styles.day, !day.isInMonth && styles.outside, day.isToday && styles.today)} role="gridcell">
            <span className={styles.dayNumber}>{day.date.getDate()}</span>
            {day.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={classNames(styles.item, item.id === selectedId && styles.selected)}
                style={cssVariables({ '--topic-color': paletteColorValue(topicColor(item.topic)) })}
                onClick={() => onSelect(item)}
                title={item.title}
              >
                <span className={styles.itemDot} />
                {item.title}
              </button>
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}
