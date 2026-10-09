'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Funnel, NewFunnel } from '@/domain/funnels/funnel';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

export const funnelsKey = (clientId: string) => [...queryKeys.client(clientId), 'funnels'] as const;

export function useFunnelsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: funnelsKey(clientId), queryFn: () => repositories.funnels.list(clientId) });
}

/** Adding, editing and removing a client's funnels. */
export function useFunnelMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: funnelsKey(clientId) });

  const create = useMutation({
    mutationKey: ['funnels', 'create'],
    mutationFn: (funnel: NewFunnel) => repositories.funnels.create(clientId, funnel, queryClient.getQueryData<Funnel[]>(funnelsKey(clientId))?.length ?? 0),
    onSettled: refresh,
  });
  const update = useMutation({
    mutationKey: ['funnels', 'update'],
    mutationFn: ({ funnelId, changes }: { funnelId: string; changes: Pick<Funnel, 'name' | 'description' | 'stages' | 'searchIntent'> }) =>
      repositories.funnels.update(funnelId, changes),
    onSettled: refresh,
  });
  const remove = useMutation({
    mutationKey: ['funnels', 'remove'],
    mutationFn: (funnelId: string) => repositories.funnels.remove(funnelId),
    onSettled: refresh,
  });
  return { create, update, remove };
}
