import type { LogAnalysis } from '@/domain/serverLogs/logSummary';

/** "access.log · Oct 3 – Oct 10". */
export function analysisLabel(analysis: LogAnalysis): string {
  const period = analysis.periodStart && analysis.periodEnd ? ` · ${formatPeriod(analysis.periodStart, analysis.periodEnd)}` : '';
  return `${analysis.fileName}${period}`;
}

const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** "Oct 3 – Oct 10" (UTC, as logs are). */
export function formatPeriod(start: string, end: string): string {
  const from = dayFormat.format(new Date(start));
  const to = dayFormat.format(new Date(end));
  return from === to ? from : `${from} – ${to}`;
}

/** "Oct 7" for an instant, in UTC like the log. */
export function formatUtcDay(instant: string): string {
  return dayFormat.format(new Date(instant));
}
