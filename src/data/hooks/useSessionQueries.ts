'use client';

import { useQuery } from '@tanstack/react-query';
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
