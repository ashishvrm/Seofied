import type { NewReport, Report, ReportDelivery, ReportSchedule, ReportScheduleInput, ReportSettings, ReportShare } from '@/domain/reports/report';
import { reportDataSchema, type ReportData } from '@/domain/reports/reportData';
import { clientLogger } from '@/lib/logging/ClientLogger';
import type { Json, Tables, TablesUpdate } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const REPORT_COLUMNS =
  'id, title, period, period_start, period_end, comparison, writing_style, status, sections, narrative, next_steps, white_label, snapshot, approved_at, sent_at, open_count, updated_at';
const SHARE_COLUMNS = 'id, report_id, token_hint, has_password, expires_at, revoked_at, view_count, last_viewed_at, created_at';
const SCHEDULE_COLUMNS = 'id, cadence, format, recipients, is_paused, next_send_at, last_sent_at';
const DELIVERY_COLUMNS = 'id, status, detail, recipients, format, created_at, sent_at';
const DELIVERIES_SHOWN = 8;

type ReportRow = Pick<
  Tables<'reports'>,
  | 'id'
  | 'title'
  | 'period'
  | 'period_start'
  | 'period_end'
  | 'comparison'
  | 'writing_style'
  | 'status'
  | 'sections'
  | 'narrative'
  | 'next_steps'
  | 'white_label'
  | 'snapshot'
  | 'approved_at'
  | 'sent_at'
  | 'open_count'
  | 'updated_at'
>;
type ShareRow = Pick<
  Tables<'report_shares'>,
  'id' | 'report_id' | 'token_hint' | 'has_password' | 'expires_at' | 'revoked_at' | 'view_count' | 'last_viewed_at' | 'created_at'
>;

/** A client's reports, their share links and the delivery schedule. */
export class ReportRepository extends SupabaseRepository {
  async list(clientId: string): Promise<Report[]> {
    const rows = await this.required(
      'List reports',
      this.supabase.from('reports').select(REPORT_COLUMNS).eq('client_id', clientId).order('created_at', { ascending: false }),
    );
    return rows.map(toReport);
  }

  async create(clientId: string, report: NewReport): Promise<Report> {
    const row = await this.required(
      'Create report',
      this.supabase
        .from('reports')
        .insert({
          client_id: clientId,
          title: report.title.trim(),
          period: report.period,
          period_start: report.periodStart,
          period_end: report.periodEnd,
          writing_style: report.writingStyle,
        })
        .select(REPORT_COLUMNS)
        .single(),
    );
    return toReport(row);
  }

  /** Changing what a report shows sends an approved report back to draft: the snapshot no longer matches. */
  async updateSettings(reportId: string, settings: ReportSettings): Promise<Report> {
    return this.update('Update report', reportId, {
      title: settings.title.trim(),
      period: settings.period,
      period_start: settings.periodStart,
      period_end: settings.periodEnd,
      comparison: settings.comparison,
      writing_style: settings.writingStyle,
      sections: [...settings.sections],
      white_label: settings.whiteLabel,
      status: 'draft',
      snapshot: null,
      approved_at: null,
      approved_by: null,
    });
  }

  async saveNarrative(reportId: string, narrative: string, nextSteps: readonly string[]): Promise<Report> {
    return this.update('Save report summary', reportId, { narrative: narrative.trim(), next_steps: [...nextSteps] });
  }

  async approve(reportId: string, snapshot: ReportData, approverId: string): Promise<Report> {
    return this.update('Approve report', reportId, {
      status: 'approved',
      snapshot: reportDataSchema.parse(snapshot) as Json,
      approved_at: new Date().toISOString(),
      approved_by: approverId,
    });
  }

  async remove(reportId: string): Promise<void> {
    await this.execute('Delete report', this.supabase.from('reports').delete().eq('id', reportId));
  }

  async listShares(clientId: string): Promise<ReportShare[]> {
    const rows = await this.required(
      'List report links',
      this.supabase.from('report_shares').select(SHARE_COLUMNS).eq('client_id', clientId).order('created_at', { ascending: false }),
    );
    return rows.map(toShare);
  }

  /** Stores only the token's hash (and a bcrypt hash of any password, made in the database). */
  async createShare(share: { reportId: string; tokenHash: string; tokenHint: string; password: string | null; expiresAt: string | null }): Promise<string> {
    return this.required(
      'Create report link',
      this.supabase.rpc('create_report_share', {
        p_report_id: share.reportId,
        p_token_hash: share.tokenHash,
        p_token_hint: share.tokenHint,
        ...(share.password ? { p_password: share.password } : {}),
        ...(share.expiresAt ? { p_expires_at: share.expiresAt } : {}),
      }),
    );
  }

  async revokeShare(shareId: string): Promise<void> {
    await this.execute('Revoke report link', this.supabase.from('report_shares').update({ revoked_at: new Date().toISOString() }).eq('id', shareId));
  }

  async loadSchedule(clientId: string): Promise<ReportSchedule | null> {
    const row = await this.optional(
      'Load report schedule',
      this.supabase.from('report_schedules').select(SCHEDULE_COLUMNS).eq('client_id', clientId).order('position').limit(1).maybeSingle(),
    );
    return row ? toSchedule(row) : null;
  }

  async saveSchedule(clientId: string, schedule: ReportScheduleInput): Promise<ReportSchedule> {
    const values = { cadence: schedule.cadence, format: schedule.format, recipients: [...schedule.recipients], is_paused: schedule.isPaused };
    const row = await this.required(
      'Save report schedule',
      schedule.id
        ? this.supabase.from('report_schedules').update(values).eq('id', schedule.id).select(SCHEDULE_COLUMNS).single()
        : this.supabase
            .from('report_schedules')
            .insert({ client_id: clientId, ...values })
            .select(SCHEDULE_COLUMNS)
            .single(),
    );
    return toSchedule(row);
  }

  /** The latest scheduled emails, newest first. */
  async loadDeliveries(clientId: string): Promise<ReportDelivery[]> {
    const rows = await this.required(
      'Load report deliveries',
      this.supabase
        .from('report_deliveries')
        .select(DELIVERY_COLUMNS)
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
        .limit(DELIVERIES_SHOWN),
    );
    return rows.map((row) => ({
      id: row.id,
      status: row.status as ReportDelivery['status'],
      detail: row.detail,
      recipientCount: row.recipients.length,
      format: row.format,
      createdAt: row.created_at,
      sentAt: row.sent_at,
    }));
  }

  private async update(operation: string, reportId: string, changes: TablesUpdate<'reports'>): Promise<Report> {
    const row = await this.required(operation, this.supabase.from('reports').update(changes).eq('id', reportId).select(REPORT_COLUMNS).single());
    return toReport(row);
  }
}

function toReport(row: ReportRow): Report {
  const snapshot = row.snapshot === null ? null : reportDataSchema.safeParse(row.snapshot);
  if (snapshot && !snapshot.success) clientLogger.warn('A report snapshot did not match the expected shape', { reportId: row.id });
  return {
    id: row.id,
    title: row.title,
    period: row.period as Report['period'],
    periodStart: row.period_start,
    periodEnd: row.period_end,
    comparison: row.comparison,
    writingStyle: row.writing_style,
    status: row.status,
    sections: row.sections,
    narrative: row.narrative,
    nextSteps: row.next_steps,
    whiteLabel: row.white_label,
    snapshot: snapshot?.success ? snapshot.data : null,
    approvedAt: row.approved_at,
    sentAt: row.sent_at,
    openCount: row.open_count,
    updatedAt: row.updated_at,
  };
}

function toShare(row: ShareRow): ReportShare {
  return {
    id: row.id,
    reportId: row.report_id,
    tokenHint: row.token_hint,
    hasPassword: row.has_password ?? false,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    viewCount: row.view_count,
    lastViewedAt: row.last_viewed_at,
    createdAt: row.created_at,
  };
}

function toSchedule(row: {
  id: string;
  cadence: ReportSchedule['cadence'];
  format: ReportSchedule['format'];
  recipients: string[];
  is_paused: boolean;
  next_send_at: string | null;
  last_sent_at: string | null;
}): ReportSchedule {
  return {
    id: row.id,
    cadence: row.cadence,
    format: row.format,
    recipients: row.recipients,
    isPaused: row.is_paused,
    nextSendAt: row.next_send_at,
    lastSentAt: row.last_sent_at,
  };
}
