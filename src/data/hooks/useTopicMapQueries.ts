'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TopicNode } from '@/domain/topics/topicMap';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

const topicMapsKey = (clientId: string) => [...queryKeys.client(clientId), 'topicMaps'] as const;

export function useTopicMapsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: topicMapsKey(clientId), queryFn: () => repositories.topicMaps.list(clientId) });
}

/** Saving maps as they grow, and removing old ones. */
export function useTopicMapMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: topicMapsKey(clientId) });

  const create = useMutation({
    mutationKey: ['topicMaps', 'create'],
    mutationFn: ({ seed, nodes }: { seed: string; nodes: readonly TopicNode[] }) => repositories.topicMaps.create(clientId, seed, nodes),
    onSettled: refresh,
  });
  const saveNodes = useMutation({
    mutationKey: ['topicMaps', 'saveNodes'],
    mutationFn: ({ mapId, nodes }: { mapId: string; nodes: readonly TopicNode[] }) => repositories.topicMaps.saveNodes(mapId, nodes),
    onSettled: refresh,
  });
  const remove = useMutation({ mutationKey: ['topicMaps', 'remove'], mutationFn: (mapId: string) => repositories.topicMaps.remove(mapId), onSettled: refresh });
  return { create, saveNodes, remove };
}
