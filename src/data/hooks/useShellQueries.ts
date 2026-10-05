'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { WorkspaceNotification } from '@/domain/notifications/notification';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';

const notificationsKey = (workspaceId: string) => [...queryKeys.workspace(workspaceId), 'notifications'] as const;

export function useNotificationsQuery(workspaceId: string, userId: string) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: notificationsKey(workspaceId),
    queryFn: () => repositories.notifications.listRecent(workspaceId, userId),
    refetchInterval: 5 * 60_000,
  });
}

/** Marks notifications read, updating the list immediately and rolling back if saving fails. */
export function useMarkNotificationsRead(workspaceId: string, userId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = notificationsKey(workspaceId);
  return useMutation({
    mutationKey: ['notifications', 'markRead'],
    mutationFn: (notificationIds: string[]) => repositories.notifications.markRead(userId, notificationIds),
    onMutate: async (notificationIds) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<WorkspaceNotification[]>(key);
      queryClient.setQueryData<WorkspaceNotification[]>(key, (current) =>
        current?.map((notification) => (notificationIds.includes(notification.id) ? { ...notification, isRead: true } : notification)),
      );
      return { previous };
    },
    onError: (_error, _ids, context) => queryClient.setQueryData(key, context?.previous),
  });
}

/** Counts of open work per screen for the sidebar badges. */
export function useWorkloadQuery(clientId: string | null) {
  const repositories = useRepositories();
  return useQuery({
    queryKey: queryKeys.clientWorkload(clientId ?? 'none'),
    queryFn: () => repositories.workload.countOpenItems(clientId as string),
    enabled: Boolean(clientId),
  });
}
