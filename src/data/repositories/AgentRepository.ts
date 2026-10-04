import type { Agent } from '@/domain/agents/agent';
import { SupabaseRepository } from './SupabaseRepository';

/** A client's AI agents, their settings and what they are waiting on. */
export class AgentRepository extends SupabaseRepository {
  async listForClient(clientId: string): Promise<Agent[]> {
    const [agents, approvals] = await Promise.all([
      this.required(
        'List agents',
        this.supabase
          .from('agents')
          .select('id, agent_key, name, description, schedule_label, mode, enabled, last_run_at, last_run_summary')
          .eq('client_id', clientId)
          .order('position'),
      ),
      this.required('List pending approvals', this.supabase.from('agent_approvals').select('agent_id').eq('client_id', clientId).eq('status', 'pending')),
    ]);
    return agents.map((row) => ({
      id: row.id,
      key: row.agent_key,
      name: row.name,
      description: row.description,
      scheduleLabel: row.schedule_label,
      mode: row.mode,
      enabled: row.enabled,
      lastRunAt: row.last_run_at,
      lastRunSummary: row.last_run_summary,
      pendingApprovals: approvals.filter((approval) => approval.agent_id === row.id).length,
    }));
  }
}
