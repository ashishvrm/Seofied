'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Mention, MentionQueryInput, MentionStatus } from '@/domain/mentions/mention';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

const mentionKeys = {
  queries: (clientId: string) => [...queryKeys.client(clientId), 'mentionQueries'] as const,
  mentions: (clientId: string) => [...queryKeys.client(clientId), 'mentions'] as const,
};

/** New mentions arrive hourly at most; the feed refreshes every few minutes while it's open. */
const FEED_REFRESH_MS = 5 * 60_000;

export function useMentionQueriesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: mentionKeys.queries(clientId), queryFn: () => repositories.mentions.queries(clientId) });
}

export function useMentionsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: mentionKeys.mentions(clientId), queryFn: () => repositories.mentions.mentions(clientId), refetchInterval: FEED_REFRESH_MS });
}

/** Managing watched queries and triaging mentions (handled, ignored, back to new). */
export function useMentionMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const refreshQueries = () => queryClient.invalidateQueries({ queryKey: mentionKeys.queries(clientId) });

  const saveQuery = useMutation({
    mutationKey: ['mentions', 'saveQuery'],
    mutationFn: ({ input, queryId }: { input: MentionQueryInput; queryId: string | null }) => repositories.mentions.saveQuery(clientId, input, queryId),
    onSettled: refreshQueries,
  });

  const deleteQuery = useMutation({
    mutationKey: ['mentions', 'deleteQuery'],
    mutationFn: (queryId: string) => repositories.mentions.deleteQuery(queryId),
    onSettled: () => Promise.all([refreshQueries(), queryClient.invalidateQueries({ queryKey: mentionKeys.mentions(clientId) })]),
  });

  const setStatus = useOptimisticListMutation<Mention, { mentionIds: readonly string[]; status: MentionStatus }>({
    queryKey: mentionKeys.mentions(clientId),
    mutationKey: ['mentions', 'setStatus'],
    mutationFn: ({ mentionIds, status }) => repositories.mentions.setStatus(mentionIds, status),
    applyOptimistically: (mentions, { mentionIds, status }) => mentions.map((mention) => (mentionIds.includes(mention.id) ? { ...mention, status } : mention)),
  });

  return { saveQuery, deleteQuery, setStatus };
}
