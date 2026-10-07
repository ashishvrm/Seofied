'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IntegrationConnection } from '@/domain/integrations/integrationCatalog';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

export const integrationsKey = (workspaceId: string) => [...queryKeys.workspace(workspaceId), 'integrations'] as const;

export function useIntegrationsQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: integrationsKey(workspaceId), queryFn: () => repositories.integrations.list(workspaceId) });
}

/** Connecting and disconnecting tools; the cached list is updated with the saved row. */
export function useIntegrationMutations(workspaceId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const replaceConnection = (saved: IntegrationConnection) =>
    queryClient.setQueryData<IntegrationConnection[]>(integrationsKey(workspaceId), (connections = []) => [
      ...connections.filter((connection) => connection.providerKey !== saved.providerKey),
      saved,
    ]);

  const connect = useMutation({
    mutationKey: ['integrations', 'connect'],
    mutationFn: ({ providerKey, statusDetail }: { providerKey: string; statusDetail: string }) =>
      repositories.integrations.connect(workspaceId, providerKey, statusDetail),
    onSuccess: replaceConnection,
  });

  const disconnect = useMutation({
    mutationKey: ['integrations', 'disconnect'],
    mutationFn: (providerKey: string) => repositories.integrations.disconnect(workspaceId, providerKey),
    onSuccess: replaceConnection,
  });

  return { connect, disconnect };
}
