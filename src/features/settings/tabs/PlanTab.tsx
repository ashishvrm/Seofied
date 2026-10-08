'use client';

import { Badge, Card, CardHeader, StatTile, StatTileRow, Text } from '@/components/ui';
import { useWorkspaceUsageQuery } from '@/data/hooks/useWorkspaceAdminQueries';
import { DEFAULT_LOCATION_LIMIT } from '@/domain/citations/citationSettings';
import { DEFAULT_GRID_POINT_LIMIT } from '@/domain/local/localGridTracking';
import { DEFAULT_KEYWORD_LIMIT } from '@/domain/rankings/trackedKeyword';
import { PLANS, planDefinition, usageLabel } from '@/domain/workspace/plans';
import { formatNumber } from '@/lib/format/formatters';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './PlanTab.module.scss';

const SALES_EMAIL = 'sales@seofied.com';

/** The workspace's plan, what it uses against the limits, and what each plan includes. */
export function PlanTab() {
  const { session } = useWorkspace();
  const plan = planDefinition(session.membership.plan);
  const usage = useWorkspaceUsageQuery(session.membership.workspaceId).data;

  return (
    <>
      <Card>
        <CardHeader title={`${plan.label} plan`} description={plan.priceLabel} />
        <StatTileRow>
          <StatTile label="Clients" value={usage ? usageLabel(usage.clients, plan.clientLimit) : '—'} />
          <StatTile label="Seats (incl. invites)" value={usage ? usageLabel(usage.seats, plan.seatLimit) : '—'} />
          <StatTile label="Tracked keywords per client" value={formatNumber(DEFAULT_KEYWORD_LIMIT)} />
          <StatTile label="Local grid points per client" value={formatNumber(DEFAULT_GRID_POINT_LIMIT)} />
          <StatTile label="Locations per client" value={formatNumber(DEFAULT_LOCATION_LIMIT)} />
        </StatTileRow>
        <Text tone="muted">
          Need more for a client, or a different plan? Email <a href={`mailto:${SALES_EMAIL}`}>{SALES_EMAIL}</a> and we’ll raise the limit the same day.
        </Text>
      </Card>
      <div className={styles.plans}>
        {PLANS.map((candidate) => (
          <Card key={candidate.key} as="article">
            <div className={styles.plan}>
              <div className={styles.planHeader}>
                <span className={styles.planName}>{candidate.label}</span>
                {candidate.key === plan.key ? <Badge color="chart-3">Current</Badge> : null}
              </div>
              <span className={styles.price}>{candidate.priceLabel}</span>
              <Text variant="meta">
                {candidate.clientLimit === null ? 'Unlimited clients' : `Up to ${candidate.clientLimit} clients`} ·{' '}
                {candidate.seatLimit === null ? 'unlimited seats' : `${candidate.seatLimit} seats`}
              </Text>
              <ul className={styles.features}>
                {candidate.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
