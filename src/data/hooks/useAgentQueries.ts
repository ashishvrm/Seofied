'use client';

import { useQuery } from '@tanstack/react-query';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

export const agentsKey = (clientId: string) => [...queryKeys.client(clientId), 'agents'] as const;

/** The client's agents with their pending approval counts. */
export function useAgentsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: agentsKey(clientId), queryFn: () => repositories.agents.listForClient(clientId) });
}
