'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { IssueStatus, SiteIssue } from '@/domain/siteHealth/siteIssue';
import type { NewTask } from '@/domain/tasks/task';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';
import { tasksKey } from './useTaskQueries';

export const siteIssuesKey = (clientId: string) => [...queryKeys.client(clientId), 'siteIssues'] as const;

export function useSiteIssuesQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: siteIssuesKey(clientId), queryFn: () => repositories.siteIssues.listForClient(clientId) });
}

/** Moving issues through fixing; handing one to developers also puts it on the task list. */
export function useSiteIssueMutations(clientId: string, userId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = siteIssuesKey(clientId);
  const workload = queryKeys.clientWorkload(clientId);

  const setStatus = useOptimisticListMutation<SiteIssue, { issueId: string; status: IssueStatus }>({
    queryKey: key,
    mutationKey: ['siteIssues', 'setStatus'],
    mutationFn: ({ issueId, status }) => repositories.siteIssues.setStatus(issueId, status),
    applyOptimistically: (issues, { issueId, status }) => issues.map((issue) => (issue.id === issueId ? { ...issue, status } : issue)),
    alsoInvalidate: [workload],
  });

  const sendToDevelopers = useMutation({
    mutationKey: ['siteIssues', 'sendToDevelopers'],
    mutationFn: async ({ issue, task }: { issue: SiteIssue; task: NewTask }) => {
      await repositories.tasks.create(clientId, task, userId);
      await repositories.siteIssues.setStatus(issue.id, 'in_progress');
    },
    onSuccess: (_, { issue }) =>
      queryClient.setQueryData<SiteIssue[]>(key, (issues) => issues?.map((entry) => (entry.id === issue.id ? { ...entry, status: 'in_progress' } : entry))),
    onSettled: () => Promise.all([queryClient.invalidateQueries({ queryKey: tasksKey(clientId) }), queryClient.invalidateQueries({ queryKey: workload })]),
  });

  return { setStatus, sendToDevelopers };
}
