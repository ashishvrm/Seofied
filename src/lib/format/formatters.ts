const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const wholeNumber = new Intl.NumberFormat('en-US');
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const shortDateWithYear = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const timeOfDay = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
const longToday = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

/** 48211 → "48,211". */
export function formatNumber(value: number): string {
  return wholeNumber.format(value);
}

/** 412000 → "412K", 1180000 → "1.18M", 3820 → "3,820". */
export function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(2))}M`;
  if (value >= 10_000) return `${Number((value / 1000).toFixed(1))}K`;
  return formatNumber(value);
}

/** "12.1K" → 12100, "74K" → 74000, "1.18M" → 1180000, "$412K" → 412000, "3,820" → 3820; null when there's no number. */
export function parseCompactNumber(label: string): number | null {
  const match = /^\$?([\d.,]+)\s*([KM])?/i.exec(label.trim());
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ''));
  const multiplier = match[2]?.toUpperCase() === 'M' ? 1_000_000 : match[2]?.toUpperCase() === 'K' ? 1000 : 1;
  return Math.round(value * multiplier);
}

/** 12100 → "12.1K" (search volumes in tables). */
export function formatVolume(value: number): string {
  return value >= 1000 ? `${Number((value / 1000).toFixed(1))}K` : String(value);
}

/** A signed change with an arrow: 3.1 → "▲ 3.1", -0.4 → "▼ 0.4". */
export function formatChange(value: number, suffix = ''): string {
  if (value === 0) return `0${suffix}`;
  return `${value > 0 ? '▲' : '▼'} ${Math.abs(value)}${suffix}`;
}

/** "2h ago", "12 min ago", "Yesterday", "3 days ago", then "Sep 26". */
export function formatRelativeTime(isoTimestamp: string, now = Date.now()): string {
  const elapsed = now - new Date(isoTimestamp).getTime();
  if (elapsed < MINUTE_MS) return 'Just now';
  if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)} min ago`;
  if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)}h ago`;
  if (elapsed < 2 * DAY_MS) return 'Yesterday';
  if (elapsed < 7 * DAY_MS) return `${Math.floor(elapsed / DAY_MS)} days ago`;
  return formatShortDate(isoTimestamp);
}

/** For use mid-sentence: "last run 2h ago", "updated yesterday", "sent Sep 26" (dates keep their capital). */
export function formatRelativeTimeInline(isoTimestamp: string, now = Date.now()): string {
  const phrase = formatRelativeTime(isoTimestamp, now);
  return /^(Just now|Yesterday)$/.test(phrase) ? phrase.toLowerCase() : phrase;
}

/** "Sep 26" (adds the year when it isn't this year). */
export function formatShortDate(isoDate: string): string {
  const date = parseDate(isoDate);
  return date.getFullYear() === new Date().getFullYear() ? shortDate.format(date) : shortDateWithYear.format(date);
}

/** "Sep 22 · 06:10". */
export function formatDateTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return `${formatShortDate(isoTimestamp)} · ${timeOfDay.format(date)}`;
}

/** "Saturday, Oct 3". */
export function formatToday(date = new Date()): string {
  return longToday.format(date);
}

/** Calendar dates ("2026-10-04") are read as local dates, not UTC midnight. */
export function parseDate(value: string): Date {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
}

/** A local date as a calendar date string ("2026-10-06"), for date inputs and date columns. */
export function toCalendarDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Whole days from today to a calendar date (negative when it has passed). */
export function daysFromToday(isoDate: string, today = new Date()): number {
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((parseDate(isoDate).getTime() - startOfToday) / DAY_MS);
}

/** "Good morning, Maya." */
export function greetingFor(firstName: string, now = new Date()): string {
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return firstName ? `${greeting}, ${firstName}.` : `${greeting}.`;
}

/** pluralize(1, 'site') → "1 site", pluralize(3, 'site') → "3 sites". */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

/** 512 → "512 B", 2_400_000 → "2.3 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${formatNumber(bytes)} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${Number(value.toFixed(value < 10 ? 1 : 0))} ${units[unit]}`;
}

export type MetricFormat = 'percent' | 'compact' | 'count' | 'decimal' | 'currency';

/** Formats a metric by kind: 34.2 → "34.2%", 412000 → "412K", 1284 → "1,284", 4.6 → "4.6", 412000 → "$412K". */
export function formatMetric(value: number, format: MetricFormat): string {
  switch (format) {
    case 'percent':
      return `${Number(value.toFixed(1))}%`;
    case 'compact':
      return formatCompact(value);
    case 'currency':
      return `$${formatCompact(value)}`;
    case 'decimal':
      return String(Number(value.toFixed(1)));
    default:
      return formatNumber(value);
  }
}

/** Whether a timestamp falls on today's local calendar date. */
export function isToday(isoTimestamp: string, today = new Date()): boolean {
  return new Date(isoTimestamp).toDateString() === today.toDateString();
}

/** "09:42" (24-hour, local time). */
export function formatTimeOfDay(isoTimestamp: string): string {
  return timeOfDay.format(new Date(isoTimestamp));
}
