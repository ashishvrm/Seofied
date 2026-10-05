'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewOutreachProspect, OutreachProspect, OutreachStage } from '@/domain/links/outreachProspect';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

export const outreachProspectsKey = (clientId: string) => [...queryKeys.client(clientId), 'outreachProspects'] as const;

export function useOutreachProspectsQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: outreachProspectsKey(clientId), queryFn: () => repositories.outreach.listProspects(clientId) });
}

type ProspectActivity = { prospectId: string; stage: OutreachStage; lastActivity: string };

/** Adding prospects and recording progress (stage moves, follow-ups sent). */
export function useOutreachMutations(clientId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = outreachProspectsKey(clientId);

  const addProspects = useMutation({
    mutationKey: ['outreach', 'addProspects'],
    mutationFn: (prospects: readonly NewOutreachProspect[]) =>
      repositories.outreach.addProspects(clientId, prospects, queryClient.getQueryData<OutreachProspect[]>(key)?.length ?? 0),
    onSuccess: (added) => queryClient.setQueryData<OutreachProspect[]>(key, (prospects) => [...(prospects ?? []), ...added]),
  });

  const recordActivity = useOptimisticListMutation<OutreachProspect, ProspectActivity & { at: string }>({
    queryKey: key,
    mutationKey: ['outreach', 'recordActivity'],
    mutationFn: ({ prospectId, stage, lastActivity, at }) => repositories.outreach.recordActivity(prospectId, { stage, lastActivity, lastActivityAt: at }),
    applyOptimistically: (prospects, { prospectId, stage, lastActivity, at }) =>
      prospects.map((prospect) => (prospect.id === prospectId ? { ...prospect, stage, lastActivity, lastActivityAt: at } : prospect)),
  });

  /** Stamps the activity with the current time, so the board and the database agree on it. */
  const recordActivityNow = (activity: ProspectActivity, options?: Parameters<typeof recordActivity.mutate>[1]) =>
    recordActivity.mutate({ ...activity, at: new Date().toISOString() }, options);

  return { addProspects, recordActivity: { mutate: recordActivityNow, isPending: recordActivity.isPending } };
}
