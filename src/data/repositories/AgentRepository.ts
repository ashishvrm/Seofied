import type { Agent, AgentActivity, AgentApproval, AgentMode } from '@/domain/agents/agent';
import { SupabaseRepository } from './SupabaseRepository';

const ACTIVITY_LIMIT = 30;

/** A client's AI agents, what they're waiting on and what they've done. */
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

  async listPendingApprovals(clientId: string): Promise<AgentApproval[]> {
    const rows = await this.required(
      'List approvals',
      this.supabase
        .from('agent_approvals')
        .select('id, agent_id, title, detail, created_at, agents(name)')
        .eq('client_id', clientId)
        .eq('status', 'pending')
        .order('created_at'),
    );
    return rows.map((row) => ({
      id: row.id,
      agentId: row.agent_id,
      agentName: row.agents?.name ?? 'Agent',
      title: row.title,
      detail: row.detail,
      createdAt: row.created_at,
    }));
  }

  async listActivity(clientId: string): Promise<AgentActivity[]> {
    const rows = await this.required(
      'List agent activity',
      this.supabase
        .from('agent_activity')
        .select('id, summary, occurred_at, agents(name)')
        .eq('client_id', clientId)
        .order('occurred_at', { ascending: false })
        .limit(ACTIVITY_LIMIT),
    );
    return rows.map((row) => ({ id: row.id, agentName: row.agents?.name ?? 'Agent', summary: row.summary, occurredAt: row.occurred_at }));
  }

  /** Approves or declines atomically (decision + activity log + audit trail) in the database. */
  async decide(approvalId: string, approve: boolean): Promise<void> {
    await this.execute('Decide agent approval', this.supabase.rpc('decide_agent_approval', { p_approval_id: approvalId, p_approve: approve }));
  }

  async update(agentId: string, changes: { enabled?: boolean; mode?: AgentMode }): Promise<void> {
    await this.execute('Update agent', this.supabase.from('agents').update(changes).eq('id', agentId));
  }
}
