import { describe, expect, it } from 'vitest';
import type { ContentItem } from './contentItem';
import { ContentPipeline } from './ContentPipeline';

const item = (overrides: Partial<ContentItem>): ContentItem =>
  ({ id: Math.random().toString(36).slice(2), title: 'Post', topic: 'Therapy', stage: 'drafting', dueDate: null, ...overrides }) as ContentItem;

const pipeline = new ContentPipeline([
  item({ id: 'a', topic: 'Therapy', stage: 'drafting', dueDate: '2026-10-14' }),
  item({ id: 'b', topic: 'Therapy', stage: 'published' }),
  item({ id: 'c', topic: 'Billing', stage: 'drafting', dueDate: '2026-11-02' }),
  item({ id: 'd', topic: '', stage: 'drafting' }),
]);

describe('ContentPipeline', () => {
  it('groups by stage and filters by topic', () => {
    expect(pipeline.countInStage('drafting')).toBe(3);
    expect(pipeline.withTopic('Therapy').items.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(pipeline.withTopic(null)).toBe(pipeline);
  });

  it('summarises topics, busiest first, skipping untopiced pieces', () => {
    expect(pipeline.topics().map(({ topic, count }) => [topic, count])).toEqual([
      ['Therapy', 2],
      ['Billing', 1],
    ]);
  });

  it('finds a piece by id', () => {
    expect(pipeline.find('c')?.topic).toBe('Billing');
    expect(pipeline.find(null)).toBeUndefined();
  });

  it('lays out a Monday-first month with due pieces on their days', () => {
    const weeks = pipeline.calendarMonth(2026, 9, new Date(2026, 9, 14));
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0][0].date.getDay()).toBe(1);
    const october = weeks.flat().filter((day) => day.isInMonth);
    expect(october).toHaveLength(31);
    const fourteenth = october[13];
    expect(fourteenth.isToday).toBe(true);
    expect(fourteenth.items.map((entry) => entry.id)).toEqual(['a']);
    expect(weeks.flat().at(-1)?.date).toEqual(new Date(2026, 10, 1));
    const november = pipeline.calendarMonth(2026, 10, new Date(2026, 9, 14)).flat();
    expect(november.find((day) => day.isInMonth && day.date.getDate() === 2)?.items.map((entry) => entry.id)).toEqual(['c']);
  });

  it('handles a month that starts on a Monday', () => {
    const weeks = pipeline.calendarMonth(2026, 5, new Date(2026, 0, 1));
    expect(weeks[0][0].date.getDate()).toBe(1);
    expect(weeks[0][0].isInMonth).toBe(true);
  });
});
