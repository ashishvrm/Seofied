'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ClientScope, WorkspaceRole } from '@/domain/workspace/workspaceRole';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

export const teamKey = (workspaceId: string) => [...queryKeys.workspace(workspaceId), 'team'] as const;

export function useTeamQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: teamKey(workspaceId), queryFn: () => repositories.team.listMembers(workspaceId) });
}

/** Team changes refresh the directory (and anything showing who has access). */
export function useTeamMutations(workspaceId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  // The audit trail and seat count change with the team.
  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.workspace(workspaceId) });
  return {
    updateRole: useMutation({
      mutationKey: ['team', 'updateRole'],
      mutationFn: ({ teamMemberId, role }: { teamMemberId: string; role: WorkspaceRole }) => repositories.team.updateRole(teamMemberId, role),
      onSettled: refresh,
    }),
    setClientScope: useMutation({
      mutationKey: ['team', 'setClientScope'],
      mutationFn: ({ teamMemberId, clientScope }: { teamMemberId: string; clientScope: ClientScope }) =>
        repositories.team.setClientScope(teamMemberId, clientScope),
      onSettled: refresh,
    }),
    setStatus: useMutation({
      mutationKey: ['team', 'setStatus'],
      mutationFn: ({ teamMemberId, status }: { teamMemberId: string; status: 'active' | 'suspended' }) => repositories.team.setStatus(teamMemberId, status),
      onSettled: refresh,
    }),
    remove: useMutation({
      mutationKey: ['team', 'remove'],
      mutationFn: (teamMemberId: string) => repositories.team.remove(teamMemberId),
      onSettled: refresh,
    }),
    grantClientAccess: useMutation({
      mutationKey: ['team', 'grantClientAccess'],
      mutationFn: ({ teamMemberId, clientId }: { teamMemberId: string; clientId: string }) => repositories.team.grantClientAccess(teamMemberId, clientId),
      onSettled: refresh,
    }),
    revokeClientAccess: useMutation({
      mutationKey: ['team', 'revokeClientAccess'],
      mutationFn: ({ teamMemberId, clientId }: { teamMemberId: string; clientId: string }) => repositories.team.revokeClientAccess(teamMemberId, clientId),
      onSettled: refresh,
    }),
  };
}
