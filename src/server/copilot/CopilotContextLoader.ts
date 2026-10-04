import 'server-only';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

/** Datasets that give Copilot enough grounding to answer about a client, kept small. */
const GROUNDING_DATASET_KEYS = ['KW', 'RK', 'ISSUES', 'ALERTS', 'PAGES', 'COMP2', 'ENGINES', 'GAPS', 'EVENTS', 'GOALS', 'TASKS0'];
const MAX_CONTEXT_CHARACTERS = 24_000;

export type CopilotGrounding = { clientName: string; projectDataJson: string };

/**
 * Loads the data Copilot may use to answer a question about one client. Runs as the signed-in
 * person, so row level security limits it to clients they can see.
 */
export class CopilotContextLoader {
  constructor(private readonly supabase: ServerSupabase) {}

  async load(clientId: string): Promise<CopilotGrounding> {
    const [client, datasets, tasks, alerts] = await Promise.all([
      this.supabase.from('clients').select('name, industry, visibility, visibility_delta, health, ai_share, status_note').eq('id', clientId).maybeSingle(),
      this.supabase.from('client_datasets').select('key, data').eq('client_id', clientId).in('key', GROUNDING_DATASET_KEYS),
      this.supabase.from('tasks').select('title, owner, due_label, priority, done').eq('client_id', clientId),
      this.supabase.from('alerts').select('title, message, severity, resolved').eq('client_id', clientId),
    ]);
    if (!client.data) throw new NotFoundError('That client project doesn’t exist or isn’t shared with you.');

    const datasetsByKey = Object.fromEntries((datasets.data ?? []).map((row) => [row.key, row.data]));
    const projectData = { client: client.data, ...datasetsByKey, tasks: tasks.data ?? [], alerts: alerts.data ?? [] };
    return { clientName: client.data.name, projectDataJson: JSON.stringify(projectData).slice(0, MAX_CONTEXT_CHARACTERS) };
  }
}
