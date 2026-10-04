'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NewTask, Task } from '@/domain/tasks/task';
import { useRepositories } from '../DataProvider';
import { queryKeys } from '../queryKeys';
import { useOptimisticListMutation } from './useOptimisticListMutation';

export const tasksKey = (clientId: string) => [...queryKeys.client(clientId), 'tasks'] as const;

export function useTasksQuery(clientId: string) {
  const repositories = useRepositories();
  return useQuery({ queryKey: tasksKey(clientId), queryFn: () => repositories.tasks.listForClient(clientId) });
}

/** Creating, completing and deleting tasks; completion updates the list immediately. */
export function useTaskMutations(clientId: string, userId: string) {
  const repositories = useRepositories();
  const queryClient = useQueryClient();
  const key = tasksKey(clientId);
  const workload = queryKeys.clientWorkload(clientId);
  const refreshCounts = () => queryClient.invalidateQueries({ queryKey: workload });

  const setCompleted = useOptimisticListMutation<Task, { taskId: string; isCompleted: boolean }>({
    queryKey: key,
    mutationKey: ['tasks', 'setCompleted'],
    mutationFn: ({ taskId, isCompleted }) => repositories.tasks.setCompleted(taskId, isCompleted),
    applyOptimistically: (tasks, { taskId, isCompleted }) =>
      tasks.map((task) => (task.id === taskId ? { ...task, completedAt: isCompleted ? new Date().toISOString() : null } : task)),
    alsoInvalidate: [workload],
  });

  const create = useMutation({
    mutationKey: ['tasks', 'create'],
    mutationFn: (task: NewTask) => repositories.tasks.create(clientId, task, userId),
    onSuccess: (created) => queryClient.setQueryData<Task[]>(key, (tasks) => [...(tasks ?? []), created]),
    onSettled: refreshCounts,
  });

  const remove = useOptimisticListMutation<Task, string>({
    queryKey: key,
    mutationKey: ['tasks', 'remove'],
    mutationFn: (taskId) => repositories.tasks.remove(taskId),
    applyOptimistically: (tasks, taskId) => tasks.filter((task) => task.id !== taskId),
    alsoInvalidate: [workload],
  });

  return { setCompleted, create, remove };
}
