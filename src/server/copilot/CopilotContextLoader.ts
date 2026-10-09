import 'server-only';
import { findAuditCheck } from '@/domain/siteAudit/auditChecks';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

const MAX_CONTEXT_CHARACTERS = 24_000;

export type CopilotGrounding = { clientName: string; projectDataJson: string };

/**
 * Loads the data Copilot may use to answer a question about one client. Runs as the signed-in
 * person, so row level security limits it to clients they can see.
 */
export class CopilotContextLoader {
  constructor(private readonly supabase: ServerSupabase) {}

  async load(clientId: string): Promise<CopilotGrounding> {
    const [client, tasks, alerts, latestAudit, datasets] = await Promise.all([
      this.supabase
        .from('clients')
        .select('name, industry, primary_domain, visibility_score, visibility_change, page_one_keywords, health_score, ai_share, status_note')
        .eq('id', clientId)
        .maybeSingle(),
      this.supabase.from('tasks').select('title, area, assignee_name, due_date, priority, completed_at').eq('client_id', clientId),
      this.supabase
        .from('alerts')
        .select('title, message, severity, occurred_at, resolved_at')
        .eq('client_id', clientId)
        .order('occurred_at', { ascending: false }),
      this.supabase
        .from('site_audits')
        .select('id, finished_at, pages_crawled, health_score, error_count, warning_count, notice_count')
        .eq('client_id', clientId)
        .eq('status', 'completed')
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      this.supabase.from('client_datasets').select('key, data').eq('client_id', clientId),
    ]);
    if (!client.data) throw new NotFoundError('That client project doesn’t exist or isn’t shared with you.');

    // Work items first, then analytics snapshots, so truncation drops the least important data.
    const projectData = {
      client: client.data,
      today: new Date().toISOString().slice(0, 10),
      tasks: tasks.data ?? [],
      alerts: alerts.data ?? [],
      siteAudit: await this.siteAudit(latestAudit.data),
      analytics: Object.fromEntries((datasets.data ?? []).map((row) => [row.key, row.data])),
    };
    return { clientName: client.data.name, projectDataJson: JSON.stringify(projectData).slice(0, MAX_CONTEXT_CHARACTERS) };
  }

  /** The latest finished site audit and its failed checks, by name. */
  private async siteAudit(audit: { id: string; [summary: string]: unknown } | null) {
    if (!audit) return null;
    const { id, ...summary } = audit;
    const { data } = await this.supabase.from('site_audit_checks').select('check_key, severity, affected_count').eq('audit_id', id);
    const checks = (data ?? [])
      .sort((first, second) => second.affected_count - first.affected_count)
      .map((check) => ({ issue: findAuditCheck(check.check_key)?.title ?? check.check_key, severity: check.severity, pages: check.affected_count }));
    return { ...summary, checks };
  }
}
