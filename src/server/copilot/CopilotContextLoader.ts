import 'server-only';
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
    const [client, tasks, alerts, issues, datasets] = await Promise.all([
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
      this.supabase.from('site_issues').select('title, severity, status, affected_pages, monthly_visits_at_risk, location').eq('client_id', clientId),
      this.supabase.from('client_datasets').select('key, data').eq('client_id', clientId),
    ]);
    if (!client.data) throw new NotFoundError('That client project doesn’t exist or isn’t shared with you.');

    // Work items first, then analytics snapshots, so truncation drops the least important data.
    const projectData = {
      client: client.data,
      today: new Date().toISOString().slice(0, 10),
      tasks: tasks.data ?? [],
      alerts: alerts.data ?? [],
      siteIssues: issues.data ?? [],
      analytics: Object.fromEntries((datasets.data ?? []).map((row) => [row.key, row.data])),
    };
    return { clientName: client.data.name, projectDataJson: JSON.stringify(projectData).slice(0, MAX_CONTEXT_CHARACTERS) };
  }
}
