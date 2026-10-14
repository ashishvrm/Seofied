import type { Database } from '@/lib/supabase/database.types';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import type { ReportData } from './reportData';
import type { ReportWritingStyle } from './reportWidgets';

export type ReportStatus = Database['public']['Enums']['report_status'];
export type ReportComparison = Database['public']['Enums']['report_comparison'];
export type ReportCadence = Database['public']['Enums']['report_cadence'];
export type ReportFormat = Database['public']['Enums']['report_format'];

export const REPORT_PERIODS = ['month', 'quarter', 'ytd', 'custom'] as const;
export type ReportPeriod = (typeof REPORT_PERIODS)[number];

export const REPORT_PERIOD_LABELS: Record<ReportPeriod, string> = { month: 'Monthly', quarter: 'Quarterly', ytd: 'Year to date', custom: 'Custom' };
export const REPORT_STYLE_LABELS: Record<ReportWritingStyle, string> = { concise: 'Concise', detailed: 'Detailed', executive: 'Executive' };
export const REPORT_COMPARISON_LABELS: Record<ReportComparison, string> = { previous_period: 'Previous period', none: 'No comparison' };
export const REPORT_STATUS_INFO: Record<ReportStatus, { label: string; color: PaletteColor }> = {
  draft: { label: 'Draft', color: 'muted' },
  approved: { label: 'Approved', color: 'success' },
  scheduled: { label: 'Scheduled', color: 'chart-4' },
  sent: { label: 'Sent', color: 'chart-2' },
};
export const REPORT_CADENCE_LABELS: Record<ReportCadence, string> = { weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly' };
export const REPORT_FORMAT_LABELS: Record<ReportFormat, string> = { pdf: 'PDF', live_link: 'Live link', slides: 'Slides' };

export type Report = {
  id: string;
  title: string;
  period: ReportPeriod;
  periodStart: string | null;
  periodEnd: string | null;
  comparison: ReportComparison;
  writingStyle: ReportWritingStyle;
  status: ReportStatus;
  sections: string[];
  narrative: string | null;
  nextSteps: string[];
  whiteLabel: boolean;
  snapshot: ReportData | null;
  approvedAt: string | null;
  sentAt: string | null;
  openCount: number;
  updatedAt: string;
};

export type ReportSettings = Pick<Report, 'title' | 'period' | 'periodStart' | 'periodEnd' | 'comparison' | 'writingStyle' | 'sections' | 'whiteLabel'>;

export type NewReport = Pick<Report, 'title' | 'period' | 'periodStart' | 'periodEnd' | 'writingStyle'>;

export type ReportSchedule = {
  id: string;
  cadence: ReportCadence;
  format: ReportFormat;
  recipients: string[];
  isPaused: boolean;
  /** When the next email goes out (set by the database from the cadence). */
  nextSendAt: string | null;
  lastSentAt: string | null;
};

export type ReportScheduleInput = Pick<ReportSchedule, 'cadence' | 'format' | 'recipients' | 'isPaused'> & { id: string | null };

export const REPORT_DELIVERY_STATUSES = ['queued', 'sent', 'failed', 'skipped'] as const;
export type ReportDeliveryStatus = (typeof REPORT_DELIVERY_STATUSES)[number];

/** One scheduled email: what happened, and why when it didn't go out. */
export type ReportDelivery = {
  id: string;
  status: ReportDeliveryStatus;
  detail: string;
  recipientCount: number;
  format: ReportFormat;
  createdAt: string;
  sentAt: string | null;
};

export const REPORT_DELIVERY_STATUS_INFO: Record<ReportDeliveryStatus, { label: string; color: PaletteColor }> = {
  queued: { label: 'Sending', color: 'chart-4' },
  sent: { label: 'Sent', color: 'success' },
  failed: { label: 'Failed', color: 'danger' },
  skipped: { label: 'Skipped', color: 'muted' },
};

export type ReportShare = {
  id: string;
  reportId: string;
  tokenHint: string;
  hasPassword: boolean;
  expiresAt: string | null;
  revokedAt: string | null;
  viewCount: number;
  lastViewedAt: string | null;
  createdAt: string;
};

export function isShareActive(share: ReportShare, now = Date.now()): boolean {
  return !share.revokedAt && (!share.expiresAt || Date.parse(share.expiresAt) > now);
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * How many monthly points of a trend belong to the report's period: the last 3 for a month (so
 * there's a trend to read), 6 for a quarter, every month since January for year to date, and the
 * months spanned for a custom range.
 */
export function periodMonthCount(report: Pick<Report, 'period' | 'periodStart' | 'periodEnd' | 'sentAt' | 'approvedAt'>): number {
  const today = reportReferenceDate(report);
  switch (report.period) {
    case 'month':
      return 3;
    case 'quarter':
      return 6;
    case 'ytd':
      return Math.max(2, today.getMonth() + 1);
    case 'custom': {
      if (!report.periodStart || !report.periodEnd) return 3;
      const start = new Date(`${report.periodStart}T00:00:00`);
      const end = new Date(`${report.periodEnd}T00:00:00`);
      return Math.max(2, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1);
    }
  }
}

/** The day a report's period is measured back from: when it was sent or approved, otherwise today. */
export function reportReferenceDate(report: Pick<Report, 'sentAt' | 'approvedAt'>, today = new Date()): Date {
  const stamp = report.sentAt ?? report.approvedAt;
  return stamp ? new Date(stamp) : today;
}

/** "September 2026", "Q3 2026", "2026 to date", "Jul 19 – Aug 18". */
export function periodLabel(report: Pick<Report, 'period' | 'periodStart' | 'periodEnd' | 'sentAt' | 'approvedAt'>): string {
  const today = reportReferenceDate(report);
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  switch (report.period) {
    case 'month':
      return `${lastMonth.toLocaleString('en-US', { month: 'long' })} ${lastMonth.getFullYear()}`;
    case 'quarter':
      return `Q${Math.floor(lastMonth.getMonth() / 3) + 1} ${lastMonth.getFullYear()}`;
    case 'ytd':
      return `${today.getFullYear()} to date`;
    case 'custom': {
      if (!report.periodStart || !report.periodEnd) return 'Custom range';
      const format = (iso: string) => {
        const date = new Date(`${iso}T00:00:00`);
        return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`;
      };
      return `${format(report.periodStart)} – ${format(report.periodEnd)}`;
    }
  }
}
