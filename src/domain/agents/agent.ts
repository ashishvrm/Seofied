import type { Database } from '@/lib/supabase/database.types';

export type AgentMode = Database['public']['Enums']['agent_mode'];

export type Agent = {
  id: string;
  key: string;
  name: string;
  description: string;
  scheduleLabel: string;
  mode: AgentMode;
  enabled: boolean;
  lastRunAt: string | null;
  lastRunSummary: string;
  pendingApprovals: number;
};

export type AgentStatus = { label: string; needsAttention: boolean };

const MODE_LABELS: Record<AgentMode, string> = { act: 'Act', ask_first: 'Ask first', suggest: 'Suggest' };

export function agentModeLabel(mode: AgentMode): string {
  return MODE_LABELS[mode];
}

/** "Review" when approvals are waiting, "Paused" when switched off, otherwise "On". */
export function agentStatus(agent: Agent): AgentStatus {
  if (agent.pendingApprovals > 0) return { label: 'Review', needsAttention: true };
  if (!agent.enabled) return { label: 'Paused', needsAttention: false };
  return { label: 'On', needsAttention: false };
}
