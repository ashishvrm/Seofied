'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { WatchedCompetitor } from '@/domain/competitors/watchedCompetitor';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

export const competitorsKey = (clientId: string) => [...queryKeys.client(clientId), 'competitors'] as const;

export function useWatchedCompetitorsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: competitorsKey(clientId), queryFn: () => repositories.competitors.listWatched(clientId) });
}

/** Watching and un-watching competitors. */
export function useCompetitorMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = competitorsKey(clientId);

  const watch = useMutation({
    mutationKey: ['competitors', 'watch'],
    mutationFn: ({ domain, position }: { domain: string; position: number }) => repositories.competitors.watch(clientId, domain, position),
    onSuccess: (added) => queryClient.setQueryData<WatchedCompetitor[]>(key, (competitors) => [...(competitors ?? []), added]),
  });

  const stopWatching = useOptimisticListMutation<WatchedCompetitor, string>({
    queryKey: key,
    mutationKey: ['competitors', 'stopWatching'],
    mutationFn: (competitorId) => repositories.competitors.stopWatching(competitorId),
    applyOptimistically: (competitors, competitorId) => competitors.filter((competitor) => competitor.id !== competitorId),
  });

  return { watch, stopWatching };
}
