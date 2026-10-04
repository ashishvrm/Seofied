'use client';

import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, CardGrid, Page, ScreenHero } from '@/components/ui';
import { useAgentMutations, useAgentsQuery } from '@/data/hooks/useAgentQueries';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { AgentActivityCard } from './components/AgentActivityCard';
import { AgentCard } from './components/AgentCard';
import { ApprovalsCard } from './components/ApprovalsCard';

/** The client's AI agents: approvals waiting, how much each may do alone, and what they did. */
export function AgentsScreen() {
  const client = useActiveClient();
  const { permissions } = useWorkspace();
  const agents = useAgentsQuery(client.id);
  const { update } = useAgentMutations(client.id);
  const activeCount = (agents.data ?? []).filter((agent) => agent.enabled).length;

  return (
    <Page>
      <ScreenHero
        eyebrow="Agents"
        context="Every action is logged and reversible"
        title={
          <>
            {activeCount} agent{activeCount === 1 ? '' : 's'} working on <Accent>{client.name}.</Accent>
          </>
        }
        description="You decide how much each one does alone: suggest, ask first, or act."
      />
      <ApprovalsCard clientId={client.id} canApprove={permissions.canApproveAgentActions} />
      <QueryBoundary query={agents} isEmpty={(list) => list.length === 0} emptyMessage="No agents are set up for this client yet.">
        {(list) => (
          <CardGrid>
            {list.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                canManage={permissions.canApproveAgentActions}
                onToggle={(target, enabled) => update.mutate({ agentId: target.id, enabled })}
                onModeChange={(target, mode) => update.mutate({ agentId: target.id, mode })}
              />
            ))}
          </CardGrid>
        )}
      </QueryBoundary>
      <AgentActivityCard clientId={client.id} />
    </Page>
  );
}
