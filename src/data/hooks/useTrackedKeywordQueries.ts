'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewTrackedKeyword, TrackedKeyword } from '@/domain/rankings/trackedKeyword';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

export const trackedKeywordsKey = (clientId: string) => [...queryKeys.client(clientId), 'trackedKeywords'] as const;

export function useTrackedKeywordsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: trackedKeywordsKey(clientId), queryFn: () => repositories.trackedKeywords.listForClient(clientId) });
}

/** Adding keywords to track (new ones appear first), tagging them and removing them. */
export function useTrackedKeywordMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = trackedKeywordsKey(clientId);

  const add = useMutation({
    mutationKey: ['trackedKeywords', 'add'],
    mutationFn: (keywords: NewTrackedKeyword[]) => repositories.trackedKeywords.addMany(clientId, keywords),
    onSuccess: (added) => queryClient.setQueryData<TrackedKeyword[]>(key, (keywords) => [...added, ...(keywords ?? [])]),
  });

  const remove = useOptimisticListMutation<TrackedKeyword, string>({
    queryKey: key,
    mutationKey: ['trackedKeywords', 'remove'],
    mutationFn: (keywordId) => repositories.trackedKeywords.remove(keywordId),
    applyOptimistically: (keywords, keywordId) => keywords.filter((keyword) => keyword.id !== keywordId),
  });

  const updateTags = useOptimisticListMutation<TrackedKeyword, { keywordId: string; tags: string[] }>({
    queryKey: key,
    mutationKey: ['trackedKeywords', 'tags'],
    mutationFn: ({ keywordId, tags }) => repositories.trackedKeywords.updateTags(keywordId, tags),
    applyOptimistically: (keywords, { keywordId, tags }) => keywords.map((keyword) => (keyword.id === keywordId ? { ...keyword, tags } : keyword)),
  });

  return { add, remove, updateTags };
}
