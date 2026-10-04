'use client';

import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Card, CardHeader } from '@/components/ui';
import { useAgentsQuery } from '@/data/hooks/useAgentQueries';
import { agentStatus } from '@/domain/agents/agent';
import { formatRelativeTimeInline } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './BackgroundAgentsCard.module.scss';

/** What the client's AI agents are doing, and which need a decision. */
export function BackgroundAgentsCard({ clientId }: { clientId: string }) {
  const agents = useAgentsQuery(clientId);
  return (
    <Card>
      <CardHeader title="Working in the background" action={<span className={styles.note}>Every action logged & reversible</span>} />
      <QueryBoundary query={agents} isEmpty={(list) => list.length === 0} emptyMessage="No agents are set up for this client yet.">
        {(list) => (
          <ul className={styles.list}>
            {list.map((agent) => {
              const status = agentStatus(agent);
              const lastRun = agent.lastRunAt ? `Last run ${formatRelativeTimeInline(agent.lastRunAt)}: ${agent.lastRunSummary}.` : 'Hasn’t run yet.';
              return (
                <li key={agent.id} className={styles.agent}>
                  <span>
                    <span className={styles.name}>{agent.name}</span>
                    <span className={styles.detail}>
                      {agent.scheduleLabel}. {agent.pendingApprovals ? `${agent.pendingApprovals} waiting for your review.` : lastRun}
                    </span>
                  </span>
                  <span className={classNames(styles.status, status.needsAttention && styles.attention)}>{status.label}</span>
                </li>
              );
            })}
          </ul>
        )}
      </QueryBoundary>
    </Card>
  );
}
