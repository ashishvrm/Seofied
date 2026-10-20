import { describe, expect, it } from 'vitest';
import {
  daysFromToday,
  formatBytes,
  formatChange,
  formatCompact,
  formatMetric,
  formatNumber,
  formatRelativeTime,
  formatRelativeTimeInline,
  formatVolume,
  greetingFor,
  parseCompactNumber,
  parseDate,
  pluralize,
  toCalendarDate,
} from './formatters';

describe('numbers', () => {
  it('formats whole and compact numbers', () => {
    expect(formatNumber(48211)).toBe('48,211');
    expect(formatCompact(3820)).toBe('3,820');
    expect(formatCompact(412_000)).toBe('412K');
    expect(formatCompact(1_180_000)).toBe('1.18M');
    expect(formatVolume(999)).toBe('999');
    expect(formatVolume(12_100)).toBe('12.1K');
  });

  it('formats file sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2_400_000)).toBe('2.3 MB');
    expect(formatBytes(52_428_800)).toBe('50 MB');
  });

  it('parses the compact labels it writes', () => {
    expect(parseCompactNumber('12.1K')).toBe(12_100);
    expect(parseCompactNumber('$412K')).toBe(412_000);
    expect(parseCompactNumber('1.18M')).toBe(1_180_000);
    expect(parseCompactNumber('3,820')).toBe(3820);
    expect(parseCompactNumber('n/a')).toBeNull();
    for (const value of [3820, 412_000, 1_180_000]) expect(parseCompactNumber(formatCompact(value))).toBe(value);
  });

  it('formats signed changes with arrows', () => {
    expect(formatChange(3.1, '%')).toBe('▲ 3.1%');
    expect(formatChange(-0.4)).toBe('▼ 0.4');
    expect(formatChange(0, '%')).toBe('0%');
  });

  it('formats metrics by kind', () => {
    expect(formatMetric(34.25, 'percent')).toBe('34.3%');
    expect(formatMetric(412_000, 'currency')).toBe('$412K');
    expect(formatMetric(4.64, 'decimal')).toBe('4.6');
    expect(formatMetric(1284, 'count')).toBe('1,284');
  });

  it('pluralizes with formatted counts', () => {
    expect(pluralize(1, 'site')).toBe('1 site');
    expect(pluralize(1200, 'query', 'queries')).toBe('1,200 queries');
    expect(pluralize(0, 'page')).toBe('0 pages');
  });
});

describe('time', () => {
  const now = Date.parse('2026-10-14T12:00:00Z');
  const ago = (ms: number) => new Date(now - ms).toISOString();

  it('describes recent times relatively', () => {
    expect(formatRelativeTime(ago(30_000), now)).toBe('Just now');
    expect(formatRelativeTime(ago(12 * 60_000), now)).toBe('12 min ago');
    expect(formatRelativeTime(ago(2 * 3_600_000), now)).toBe('2h ago');
    expect(formatRelativeTime(ago(30 * 3_600_000), now)).toBe('Yesterday');
    expect(formatRelativeTime(ago(3 * 86_400_000), now)).toBe('3 days ago');
  });

  it('lower-cases words, not dates, mid-sentence', () => {
    expect(formatRelativeTimeInline(ago(30 * 3_600_000), now)).toBe('yesterday');
    expect(formatRelativeTimeInline(ago(2 * 3_600_000), now)).toBe('2h ago');
  });

  it('reads calendar dates as local dates and writes them back', () => {
    const date = parseDate('2026-01-05');
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2026, 0, 5, 0]);
    expect(toCalendarDate(date)).toBe('2026-01-05');
  });

  it('counts whole days from today', () => {
    const today = new Date(2026, 9, 14, 18, 30);
    expect(daysFromToday('2026-10-14', today)).toBe(0);
    expect(daysFromToday('2026-10-21', today)).toBe(7);
    expect(daysFromToday('2026-10-13', today)).toBe(-1);
  });

  it('greets by time of day', () => {
    expect(greetingFor('Maya', new Date(2026, 0, 1, 9))).toBe('Good morning, Maya.');
    expect(greetingFor('', new Date(2026, 0, 1, 15))).toBe('Good afternoon.');
    expect(greetingFor('Maya', new Date(2026, 0, 1, 20))).toBe('Good evening, Maya.');
  });
});
