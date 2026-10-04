'use client';

import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Card, CardTitle } from '@/components/ui';
import { useAgentActivityQuery } from '@/data/hooks/useAgentQueries';
import { formatDateTime, formatTimeOfDay, isToday } from '@/lib/format/formatters';
import styles from './AgentActivityCard.module.scss';

/** Today shows just the time; older entries show the date too. */
function activityTime(occurredAt: string): string {
  return isToday(occurredAt) ? formatTimeOfDay(occurredAt) : formatDateTime(occurredAt);
}

/** Everything the agents did, newest first. */
export function AgentActivityCard({ clientId }: { clientId: string }) {
  const activity = useAgentActivityQuery(clientId);
  return (
    <Card>
      <CardTitle>Activity</CardTitle>
      <QueryBoundary query={activity} isEmpty={(list) => list.length === 0} emptyMessage="No agent activity yet.">
        {(list) => (
          <ul className={styles.log}>
            {list.map((entry) => (
              <li key={entry.id} className={styles.entry}>
                <time className={styles.time} dateTime={entry.occurredAt}>
                  {activityTime(entry.occurredAt)}
                </time>
                <span className={styles.agent}>{entry.agentName}</span>
                <span className={styles.summary}>{entry.summary}</span>
              </li>
            ))}
          </ul>
        )}
      </QueryBoundary>
    </Card>
  );
}
