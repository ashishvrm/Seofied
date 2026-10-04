'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { WorkspaceRole } from '@/domain/workspace/workspaceRole';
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
  const refresh = () => queryClient.invalidateQueries({ queryKey: teamKey(workspaceId) });
  return {
    updateRole: useMutation({
      mutationKey: ['team', 'updateRole'],
      mutationFn: ({ teamMemberId, role }: { teamMemberId: string; role: WorkspaceRole }) => repositories.team.updateRole(teamMemberId, role),
      onSettled: refresh,
    }),
    revokeClientAccess: useMutation({
      mutationKey: ['team', 'revokeClientAccess'],
      mutationFn: ({ teamMemberId, clientId }: { teamMemberId: string; clientId: string }) => repositories.team.revokeClientAccess(teamMemberId, clientId),
      onSettled: refresh,
    }),
  };
}
