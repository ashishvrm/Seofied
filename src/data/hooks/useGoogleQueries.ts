'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { GooglePropertyOption, SyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { apiClient } from '@/lib/http/ApiClient';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

const googleConnectionsKey = (workspaceId: string) => [...queryKeys.workspace(workspaceId), 'googleConnections'] as const;
const clientGoogleKey = (clientId: string) => [...queryKeys.client(clientId), 'googleProperties'] as const;

export function useGoogleConnectionsQuery(workspaceId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: googleConnectionsKey(workspaceId), queryFn: () => repositories.google.connections(workspaceId) });
}

export function useClientGooglePropertiesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: clientGoogleKey(clientId), queryFn: () => repositories.google.clientProperties(clientId) });
}

/** The properties a client could link, fetched from Google when the picker opens. */
export function useGooglePropertyOptionsQuery(clientId: string, product: SyncedGoogleProduct | null) {
  return useQuery({
    queryKey: [...clientGoogleKey(clientId), 'options', product],
    queryFn: () => apiClient.get<{ options: GooglePropertyOption[] }>(`/api/clients/${clientId}/google/properties?product=${product}`),
    enabled: product !== null,
    staleTime: 5 * 60_000,
  });
}

export function useGoogleConnectionMutations(workspaceId: string) {
  const queryClient = useQueryClient();
  const disconnect = useMutation({
    mutationKey: ['google', 'disconnect'],
    mutationFn: (connectionId: string) => apiClient.delete<{ disconnected: boolean }>(`/api/integrations/google/connections/${connectionId}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.workspace(workspaceId) }),
  });
  return { disconnect };
}

/** Linking a client to a property and syncing it; a sync refreshes every dataset the screens read. */
export function useClientGoogleMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refreshLinks = () => queryClient.invalidateQueries({ queryKey: clientGoogleKey(clientId) });

  const sync = useMutation({
    mutationKey: ['google', 'sync'],
    mutationFn: (product: SyncedGoogleProduct) => apiClient.post<{ syncedAt: string }>(`/api/clients/${clientId}/google/sync`, { product }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.client(clientId) }),
  });
  const link = useMutation({
    mutationKey: ['google', 'link'],
    mutationFn: ({ product, option }: { product: SyncedGoogleProduct; option: GooglePropertyOption }) =>
      repositories.google.linkProperty(clientId, { product, connectionId: option.connectionId, propertyId: option.propertyId, propertyName: option.name }),
    onSettled: refreshLinks,
  });
  const unlink = useMutation({
    mutationKey: ['google', 'unlink'],
    mutationFn: (product: SyncedGoogleProduct) => repositories.google.unlinkProperty(clientId, product),
    onSettled: refreshLinks,
  });
  return { sync, link, unlink };
}
