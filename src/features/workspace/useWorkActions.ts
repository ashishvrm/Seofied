'use client';

import { useToast } from '@/components/ui';
import { useContentMutations } from '@/data/hooks/useContentQueries';
import { useTaskMutations } from '@/data/hooks/useTaskQueries';
import { useTrackedKeywordMutations } from '@/data/hooks/useTrackedKeywordQueries';
import { routes } from '@/domain/navigation/routes';
import { TRACKING_LOCATIONS } from '@/domain/rankings/trackedKeyword';
import type { NewTask } from '@/domain/tasks/task';
import { firstNameOf } from '@/domain/workspace/session';
import { pluralize } from '@/lib/format/formatters';
import { useActiveClient } from './ActiveClientProvider';
import { useWorkspace } from './WorkspaceProvider';

type TaskRequest = Omit<NewTask, 'assigneeName' | 'dueDate'> & Partial<Pick<NewTask, 'assigneeName' | 'dueDate'>>;
type ContentIdeaRequest = { title: string; targetKeyword: string; topic: string; source: string };

/**
 * Turning insight into work from any screen: add a task, add a content idea or track keywords.
 * Each confirms with a toast that links to where the new item lives.
 */
export function useWorkActions() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const tasks = useTaskMutations(client.id, session.user.userId);
  const content = useContentMutations(client.id, session.user.userId);
  const tracked = useTrackedKeywordMutations(client.id);
  const owner = firstNameOf(session.user);
  const failed = () => showToast('That didn’t save. Please try again.');

  const addTask = (task: TaskRequest, message = 'Added to Tasks.') =>
    tasks.create.mutate(
      { assigneeName: owner, dueDate: null, ...task },
      { onSuccess: () => showToast(message, { label: 'Open Tasks', href: routes.clientScreen(client.id, 'tasks') }), onError: failed },
    );

  const addContentIdea = (idea: ContentIdeaRequest, message = 'Added to Content as an idea — build its brief there.') =>
    content.create.mutate(
      { ...idea, ownerName: owner, dueDate: null },
      { onSuccess: () => showToast(message, { label: 'Open Content', href: routes.clientScreen(client.id, 'content') }), onError: failed },
    );

  const trackKeywords = (keywords: readonly { keyword: string; tag: string }[]) =>
    tracked.add.mutate(
      keywords.map(({ keyword, tag }) => ({ keyword, tags: [tag], location: TRACKING_LOCATIONS[0], device: 'both', frequency: 'daily' })),
      {
        onSuccess: (added) =>
          showToast(added.length ? `Tracking ${pluralize(added.length, 'keyword')} — first positions after the next check.` : 'Already tracked.', {
            label: 'Open Rankings',
            href: routes.clientScreen(client.id, 'rankings', { tab: 'tracked' }),
          }),
        onError: failed,
      },
    );

  return { addTask, addContentIdea, trackKeywords, isSaving: tasks.create.isPending || content.create.isPending || tracked.add.isPending };
}
