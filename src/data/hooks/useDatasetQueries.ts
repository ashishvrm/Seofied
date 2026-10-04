'use client';

import { useQuery } from '@tanstack/react-query';
import type { DatasetDefinition } from '@/domain/datasets/DatasetDefinition';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

/** One analytics snapshot for a client (or workspace). `data` is null when not imported yet. */
export function useDatasetQuery<TDefinition extends DatasetDefinition>(definition: TDefinition, ownerId: string) {
  const repositories = useRepositories();
  const key = definition.scope === 'client' ? queryKeys.clientDataset(ownerId, definition.key) : queryKeys.workspaceDataset(ownerId, definition.key);
  return useQuery({ queryKey: key, queryFn: () => repositories.datasets.load(definition, ownerId) });
}

/** The same client dataset for several clients at once (e.g. portfolio sparklines). */
export function useDatasetForClientsQuery<TDefinition extends DatasetDefinition>(definition: TDefinition, clientIds: string[]) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: ['clients', [...clientIds].sort().join(','), 'dataset', definition.key],
    queryFn: () => repositories.datasets.loadForClients(definition, clientIds),
    enabled: clientIds.length > 0,
  });
}
