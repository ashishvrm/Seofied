'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Agent, AgentApproval, AgentMode } from '@/domain/agents/agent';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

export const agentsKey = (clientId: string) => [...queryKeys.client(clientId), 'agents'] as const;
const approvalsKey = (clientId: string) => [...queryKeys.client(clientId), 'agentApprovals'] as const;
const activityKey = (clientId: string) => [...queryKeys.client(clientId), 'agentActivity'] as const;

/** The client's agents with their pending approval counts. */
export function useAgentsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: agentsKey(clientId), queryFn: () => repositories.agents.listForClient(clientId) });
}

export function useAgentApprovalsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: approvalsKey(clientId), queryFn: () => repositories.agents.listPendingApprovals(clientId) });
}

export function useAgentActivityQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: activityKey(clientId), queryFn: () => repositories.agents.listActivity(clientId) });
}

/** Pausing agents, changing how much they may do alone, and deciding on their requests. */
export function useAgentMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();

  const update = useOptimisticListMutation<Agent, { agentId: string; enabled?: boolean; mode?: AgentMode }>({
    queryKey: agentsKey(clientId),
    mutationKey: ['agents', 'update'],
    mutationFn: ({ agentId, ...changes }) => repositories.agents.update(agentId, changes),
    applyOptimistically: (agents, { agentId, ...changes }) => agents.map((agent) => (agent.id === agentId ? { ...agent, ...changes } : agent)),
  });

  const decide = useMutation({
    mutationKey: ['agentApprovals', 'decide'],
    mutationFn: ({ approvalId, approve }: { approvalId: string; approve: boolean }) => repositories.agents.decide(approvalId, approve),
    onMutate: async ({ approvalId }) => {
      await queryClient.cancelQueries({ queryKey: approvalsKey(clientId) });
      const previous = queryClient.getQueryData<AgentApproval[]>(approvalsKey(clientId));
      queryClient.setQueryData<AgentApproval[]>(approvalsKey(clientId), (approvals) => approvals?.filter((approval) => approval.id !== approvalId));
      return { previous };
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(approvalsKey(clientId), context?.previous),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: activityKey(clientId) }),
        queryClient.invalidateQueries({ queryKey: agentsKey(clientId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.clientWorkload(clientId) }),
      ]),
  });

  return { update, decide };
}
