'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewClientProject } from '@/domain/clients/client';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

/** The signed-in person and their workspace, or why there is none (signed out, no workspace). */
export function useSessionQuery() {
  const repositories = useRepositories();
  return useQuery({ queryKey: queryKeys.session(), queryFn: () => repositories.session.loadCurrent(), staleTime: 5 * 60_000 });
}

/** Client projects the person can see in a workspace. */
export function useClientsQuery(workspaceId: string | undefined) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: queryKeys.clients(workspaceId ?? 'none'),
    queryFn: () => repositories.clients.listForWorkspace(workspaceId as string),
    enabled: Boolean(workspaceId),
  });
}

/** Saves the person's name and job title, then refreshes the session that shows them. */
export function useUpdateProfile(userId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['profile', 'update'],
    mutationFn: (changes: { fullName: string; jobTitle: string }) => repositories.session.updateProfile(userId, changes),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.session() }),
  });
}

/** Onboarding: creates a client (with its sites, competitors and topics) and refreshes the client list. */
export function useCreateClient(workspaceId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['clients', 'create'],
    mutationFn: (project: NewClientProject) => repositories.clients.create(workspaceId, project),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.clients(workspaceId) }),
  });
}
