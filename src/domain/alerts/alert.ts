import type { Database } from '@/lib/supabase/database.types';
import type { AppScreen } from '../navigation/screens';

export type AlertSeverity = Database['public']['Enums']['alert_severity'];

export type Alert = {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  targetScreen: AppScreen;
  actionLabel: string;
  occurredAt: string;
  resolvedAt: string | null;
  snoozedUntil: string | null;
};

export type AlertRule = { id: string; condition: string; channel: string; enabled: boolean };

export type AlertFilter = 'open' | 'resolved' | 'all';

export const SNOOZE_DAYS = 7;

const SEVERITY_LABELS: Record<AlertSeverity, string> = { urgent: 'Urgent', high: 'High', medium: 'Medium', good_news: 'Good news' };

export function severityLabel(severity: AlertSeverity): string {
  return SEVERITY_LABELS[severity];
}

export function isSnoozed(alert: Alert, now = Date.now()): boolean {
  return alert.snoozedUntil !== null && new Date(alert.snoozedUntil).getTime() > now;
}

/** Open = unresolved and not snoozed; resolved = resolved; all = everything. */
export function matchesFilter(alert: Alert, filter: AlertFilter, now = Date.now()): boolean {
  if (filter === 'all') return true;
  if (filter === 'resolved') return alert.resolvedAt !== null;
  return alert.resolvedAt === null && !isSnoozed(alert, now);
}

export const ALERT_CHANNELS = ['In app', 'Email', 'Slack', 'Monday digest'] as const;
