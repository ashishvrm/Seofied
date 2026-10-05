'use client';

import { useState } from 'react';
import { DonutChart, TrendChart } from '@/components/charts';
import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Accent, Button, Card, CardRow, CardTitle, FilterChips, Page, ScreenHero, Split, useToast } from '@/components/ui';
import { useTaskMutations, useTasksQuery } from '@/data/hooks/useTaskQueries';
import { firstNameOf } from '@/domain/workspace/session';
import { TASK_BUCKETS, TaskBoard, type TaskFilter } from '@/domain/tasks/TaskBoard';
import { areaColor, areaLabel, isDone, type Task } from '@/domain/tasks/task';
import { formatShortDate } from '@/lib/format/formatters';
import { useActiveClient } from '../workspace/ActiveClientProvider';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { NewTaskDialog } from './components/NewTaskDialog';
import { TaskRow } from './components/TaskRow';
import styles from './TasksScreen.module.scss';

const FILTERS: readonly { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'mine', label: 'Mine' },
  { value: 'devTeam', label: 'Dev team' },
];

const BURNDOWN_DAYS = 10;

/** Everything to do for a client, grouped by when it's due, with progress charts. */
export function TasksScreen() {
  const client = useActiveClient();
  const { session, permissions } = useWorkspace();
  const tasksQuery = useTasksQuery(client.id);
  const { setCompleted, create } = useTaskMutations(client.id, session.user.userId);
  const { showToast } = useToast();
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [isCreating, setIsCreating] = useState(false);
  const firstName = firstNameOf(session.user);

  const toggle = (task: Task) => {
    const completing = !isDone(task);
    setCompleted.mutate({ taskId: task.id, isCompleted: completing });
    if (completing) showToast('Done — nice work.');
  };

  return (
    <Page>
      <QueryBoundary query={tasksQuery} loadingMessage="Loading tasks…">
        {(tasks) => {
          const board = new TaskBoard(tasks);
          const visible = board.filtered(filter, firstName);
          return (
            <>
              <CardRow>
                <ScreenHero
                  eyebrow="Tasks"
                  context={`Everything to do for ${client.name}`}
                  title={
                    <>
                      <Accent>{board.openCount} open</Accent> tasks across {board.openAreaCount} area{board.openAreaCount === 1 ? '' : 's'}.
                    </>
                  }
                  description="Every recommendation can become a task in one click. Finished tasks feed back to Seofied, so it learns what your team acts on."
                >
                  <Split>
                    <FilterChips options={FILTERS} value={filter} onChange={setFilter} label="Show tasks for" />
                    {permissions.canEditClientData ? (
                      <Button variant="primary" onClick={() => setIsCreating(true)}>
                        New task +
                      </Button>
                    ) : null}
                  </Split>
                </ScreenHero>
                <Card grow={1} basis={300}>
                  <CardTitle>This sprint</CardTitle>
                  <DonutChart
                    segments={[
                      { label: 'Done', value: board.doneCount, color: 'success' },
                      { label: 'Open', value: board.openCount, color: 'border-strong' },
                    ]}
                    centerLabel="tasks"
                    size={150}
                  />
                </Card>
              </CardRow>

              <CardRow align="start">
                <div className={styles.groups}>
                  {TASK_BUCKETS.map(({ bucket, label }) => {
                    const bucketTasks = visible.inBucket(bucket);
                    return (
                      <Card key={bucket} padding="list" stacked={false}>
                        <div className={styles.groupHeader}>
                          <span>{label}</span>
                          <span className={styles.groupCount}>{bucketTasks.length}</span>
                        </div>
                        {bucketTasks.map((task) => (
                          <TaskRow key={task.id} task={task} clientId={client.id} canEdit={permissions.canEditClientData} onToggle={toggle} />
                        ))}
                      </Card>
                    );
                  })}
                </div>
                <div className={styles.sidebar}>
                  <Card>
                    <CardTitle>Burndown · {BURNDOWN_DAYS} days</CardTitle>
                    <BurndownChart board={board} />
                  </Card>
                  <Card>
                    <CardTitle>Open by area</CardTitle>
                    <DonutChart
                      segments={[...board.openCountByArea()].map(([area, count]) => ({ label: areaLabel(area), value: count, color: areaColor(area) }))}
                      centerLabel="open tasks"
                      size={140}
                    />
                  </Card>
                </div>
              </CardRow>
            </>
          );
        }}
      </QueryBoundary>
      <NewTaskDialog isOpen={isCreating} onClose={() => setIsCreating(false)} onCreate={(task) => create.mutateAsync(task)} defaultAssignee={firstName} />
    </Page>
  );
}

/** Open tasks per day against an even burn to zero. */
function BurndownChart({ board }: { board: TaskBoard }) {
  const days = board.burndown(BURNDOWN_DAYS);
  const start = days[0]?.openTasks ?? 0;
  return (
    <TrendChart
      series={[
        { name: 'Open tasks', color: 'chart-4', values: days.map((day) => day.openTasks), filled: true },
        {
          name: 'Ideal',
          color: 'muted',
          values: days.map((_, index) => Number((start - (start * index) / (days.length - 1 || 1)).toFixed(1))),
          style: 'dashed',
          weight: 'thin',
        },
      ]}
      labels={days.map((day) => formatShortDate(day.date.toISOString()))}
      height={160}
      minimum={0}
    />
  );
}
