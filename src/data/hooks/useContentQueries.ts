'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ContentItem, ContentStage, NewContentItem } from '@/domain/content/contentItem';
import type { NewTask } from '@/domain/tasks/task';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';
import { tasksKey } from './useTaskQueries';

export const contentKey = (clientId: string) => [...queryKeys.client(clientId), 'content'] as const;

export function useContentQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: contentKey(clientId), queryFn: () => repositories.content.listForClient(clientId) });
}

/** Creating pieces, moving them through the pipeline, saving drafts and sending them for review. */
export function useContentMutations(clientId: string, userId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = contentKey(clientId);
  const workload = queryKeys.clientWorkload(clientId);
  const updateCachedItem = (contentId: string, changes: Partial<ContentItem>) =>
    queryClient.setQueryData<ContentItem[]>(key, (items) => items?.map((item) => (item.id === contentId ? { ...item, ...changes } : item)));

  const create = useMutation({
    mutationKey: ['content', 'create'],
    mutationFn: (item: NewContentItem) => repositories.content.create(clientId, item),
    onSuccess: (created) => queryClient.setQueryData<ContentItem[]>(key, (items) => [...(items ?? []), created]),
  });

  const moveToStage = useOptimisticListMutation<ContentItem, { contentId: string; stage: ContentStage }>({
    queryKey: key,
    mutationKey: ['content', 'moveToStage'],
    mutationFn: ({ contentId, stage }) => repositories.content.moveToStage(contentId, stage),
    applyOptimistically: (items, { contentId, stage }) => items.map((item) => (item.id === contentId ? { ...item, stage } : item)),
    alsoInvalidate: [workload],
  });

  const saveDraft = useMutation({
    mutationKey: ['content', 'saveDraft'],
    mutationFn: ({ contentId, bodyHtml, readinessScore }: { contentId: string; bodyHtml: string; readinessScore: number }) =>
      repositories.content.saveDraft(contentId, bodyHtml, readinessScore),
    onSuccess: (_, { contentId, bodyHtml, readinessScore }) => updateCachedItem(contentId, { bodyHtml, readinessScore }),
  });

  const saveBrief = useMutation({
    mutationKey: ['content', 'saveBrief'],
    mutationFn: ({ contentId, brief }: { contentId: string; brief: Pick<ContentItem, 'briefOutline' | 'briefQuestions' | 'targetWordCount'> }) =>
      repositories.content.saveBrief(contentId, brief),
    onSuccess: (_, { contentId, brief }) => updateCachedItem(contentId, { ...brief, stage: 'drafting' }),
  });

  /** Moves the piece to "In review" and gives the reviewer a task for it. */
  const sendForReview = useMutation({
    mutationKey: ['content', 'sendForReview'],
    mutationFn: async ({ contentId, reviewTask }: { contentId: string; reviewTask: NewTask }) => {
      await repositories.content.moveToStage(contentId, 'in_review');
      await repositories.tasks.create(clientId, reviewTask, userId);
    },
    onSuccess: (_, { contentId }) => updateCachedItem(contentId, { stage: 'in_review' }),
    onSettled: () => Promise.all([queryClient.invalidateQueries({ queryKey: tasksKey(clientId) }), queryClient.invalidateQueries({ queryKey: workload })]),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: key });

  return { create, moveToStage, saveBrief, saveDraft, sendForReview, updateCachedItem, refresh };
}
