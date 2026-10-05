'use client';

import { useToast } from '@/components/ui';
import { useContentMutations } from '@/data/hooks/useContentQueries';
import { useTaskMutations } from '@/data/hooks/useTaskQueries';
import { useTrackedKeywordMutations } from '@/data/hooks/useTrackedKeywordQueries';
import type { KeywordOpportunity } from '@/domain/datasets/opportunityDatasets';
import { routes } from '@/domain/navigation/routes';
import { workingTitle } from '@/domain/opportunities/keywordOpportunity';
import { TRACKING_LOCATIONS } from '@/domain/rankings/trackedKeyword';
import type { NewTask } from '@/domain/tasks/task';
import { firstNameOf } from '@/domain/workspace/session';
import { pluralize } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';

const OPPORTUNITY_SOURCE = 'From Opportunities';

/** What Opportunities can do with keywords: track them in Rankings, plan content for them, or hand off a task. */
export function useOpportunityActions() {
  const client = useActiveClient();
  const { session } = useWorkspace();
  const { showToast } = useToast();
  const tracked = useTrackedKeywordMutations(client.id);
  const content = useContentMutations(client.id, session.user.userId);
  const tasks = useTaskMutations(client.id, session.user.userId);
  const owner = firstNameOf(session.user);
  const failed = () => showToast('That didn’t save. Please try again.');

  const track = (opportunities: readonly KeywordOpportunity[]) =>
    tracked.add.mutate(
      opportunities.map((opportunity) => ({
        keyword: opportunity.keyword,
        tags: [opportunity.topic],
        location: TRACKING_LOCATIONS[0],
        device: 'both',
        frequency: 'daily',
      })),
      {
        onSuccess: (added) =>
          showToast(added.length ? `Tracking ${pluralize(added.length, 'keyword')} — first positions after the next check.` : 'Already tracked.', {
            label: 'Open Rankings',
            href: `${routes.clientScreen(client.id, 'rankings')}?tab=tracked`,
          }),
        onError: failed,
      },
    );

  /** One content idea covering the keywords (the first one is its target). */
  const planContent = (opportunities: readonly KeywordOpportunity[], title?: string) => {
    const [lead] = opportunities;
    if (!lead) return;
    content.create.mutate(
      {
        title: title ?? workingTitle(lead.keyword),
        targetKeyword: lead.keyword,
        topic: lead.topic,
        ownerName: owner,
        dueDate: null,
        source: opportunities.length > 1 ? `${OPPORTUNITY_SOURCE} · covers ${opportunities.length} keywords` : OPPORTUNITY_SOURCE,
      },
      {
        onSuccess: () =>
          showToast('Added to Content as an idea — build its brief there.', { label: 'Open Content', href: routes.clientScreen(client.id, 'content') }),
        onError: failed,
      },
    );
  };

  const planTopic = (topic: string, leadKeyword: string) =>
    content.create.mutate(
      { title: `${topic}: topic plan`, targetKeyword: leadKeyword, topic, ownerName: owner, dueDate: null, source: OPPORTUNITY_SOURCE },
      {
        onSuccess: () => showToast(`Topic plan for “${topic}” added to Content.`, { label: 'Open Content', href: routes.clientScreen(client.id, 'content') }),
        onError: failed,
      },
    );

  const createTask = (task: Omit<NewTask, 'assigneeName' | 'dueDate'>) =>
    tasks.create.mutate(
      { ...task, assigneeName: owner, dueDate: null },
      { onSuccess: () => showToast('Added to Tasks.', { label: 'Open Tasks', href: routes.clientScreen(client.id, 'tasks') }), onError: failed },
    );

  return { track, planContent, planTopic, createTask, isTracking: tracked.add.isPending, isPlanning: content.create.isPending };
}
