import { parseDate } from '@/lib/format/formatters';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { topicColor, type ContentItem, type ContentStage } from './contentItem';

export type TopicSummary = { topic: string; count: number; color: PaletteColor };

export type CalendarDay = { date: Date; isInMonth: boolean; isToday: boolean; items: ContentItem[] };

const DAYS_PER_WEEK = 7;

/** A client's content grouped the ways the Content screen shows it: by stage, topic and due date. */
export class ContentPipeline {
  constructor(readonly items: readonly ContentItem[]) {}

  withTopic(topic: string | null): ContentPipeline {
    return topic ? new ContentPipeline(this.items.filter((item) => item.topic === topic)) : this;
  }

  inStage(stage: ContentStage): ContentItem[] {
    return this.items.filter((item) => item.stage === stage);
  }

  countInStage(stage: ContentStage): number {
    return this.inStage(stage).length;
  }

  topics(): TopicSummary[] {
    const counts = new Map<string, number>();
    for (const item of this.items) if (item.topic) counts.set(item.topic, (counts.get(item.topic) ?? 0) + 1);
    return [...counts].map(([topic, count]) => ({ topic, count, color: topicColor(topic) })).sort((first, second) => second.count - first.count);
  }

  find(contentId: string | null): ContentItem | undefined {
    return this.items.find((item) => item.id === contentId);
  }

  /** Weeks (Monday first) covering the month, each day with the pieces due on it. */
  calendarMonth(year: number, monthIndex: number, today = new Date()): CalendarDay[][] {
    const firstOfMonth = new Date(year, monthIndex, 1);
    const mondayOffset = (firstOfMonth.getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
    const lastOfMonth = new Date(year, monthIndex + 1, 0);
    const dayCount = Math.ceil((mondayOffset + lastOfMonth.getDate()) / DAYS_PER_WEEK) * DAYS_PER_WEEK;
    const days = Array.from({ length: dayCount }, (_, index) => {
      const date = new Date(year, monthIndex, 1 - mondayOffset + index);
      return {
        date,
        isInMonth: date.getMonth() === monthIndex,
        isToday: date.toDateString() === today.toDateString(),
        items: this.items.filter((item) => item.dueDate && parseDate(item.dueDate).toDateString() === date.toDateString()),
      };
    });
    return Array.from({ length: dayCount / DAYS_PER_WEEK }, (_, week) => days.slice(week * DAYS_PER_WEEK, (week + 1) * DAYS_PER_WEEK));
  }
}
