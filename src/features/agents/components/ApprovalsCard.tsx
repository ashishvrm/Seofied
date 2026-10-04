'use client';

import { QueryBoundary } from '@/components/data/QueryBoundary';
import { Button, Card, StatusDot, useToast } from '@/components/ui';
import { useAgentApprovalsQuery, useAgentMutations } from '@/data/hooks/useAgentQueries';
import styles from './ApprovalsCard.module.scss';

/** Agent actions waiting for a person's go-ahead. */
export function ApprovalsCard({ clientId, canApprove }: { clientId: string; canApprove: boolean }) {
  const approvals = useAgentApprovalsQuery(clientId);
  const { decide } = useAgentMutations(clientId);
  const { showToast } = useToast();

  const decideOn = (approvalId: string, approve: boolean) =>
    decide.mutate(
      { approvalId, approve },
      {
        onSuccess: () => showToast(approve ? 'Approved — the agent will go ahead.' : 'Declined. The agent won’t do this.'),
        onError: () => showToast('That decision couldn’t be saved. Please try again.'),
      },
    );

  return (
    <Card>
      <span className={styles.heading}>
        <StatusDot color="danger" />
        Waiting for you
      </span>
      <QueryBoundary query={approvals} isEmpty={(list) => list.length === 0} emptyMessage="All caught up — nothing needs approval.">
        {(list) =>
          list.map((approval) => (
            <div key={approval.id} className={styles.approval}>
              <span className={styles.text}>
                <span className={styles.agent}>{approval.agentName}</span>
                <span className={styles.title}>{approval.title}</span>
                <span className={styles.detail}>{approval.detail}</span>
              </span>
              {canApprove ? (
                <span className={styles.actions}>
                  <Button onClick={() => decideOn(approval.id, false)}>Decline</Button>
                  <Button variant="primary" onClick={() => decideOn(approval.id, true)}>
                    Approve
                  </Button>
                </span>
              ) : (
                <span className={styles.detail}>A strategist or admin approves this</span>
              )}
            </div>
          ))
        }
      </QueryBoundary>
    </Card>
  );
}
