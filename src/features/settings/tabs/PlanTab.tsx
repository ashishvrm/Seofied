'use client';

import { useState } from 'react';
import { Badge, Button, Card, CardHeader, NoticeBanner, Select, StatTile, StatTileRow, Text, useToast } from '@/components/ui';
import { useBillingMutations, useWorkspaceBillingQuery } from '@/data/hooks/useBillingQueries';
import { useWorkspaceUsageQuery } from '@/data/hooks/useWorkspaceAdminQueries';
import { DEFAULT_LOCATION_LIMIT } from '@/domain/citations/citationSettings';
import { DEFAULT_GRID_POINT_LIMIT } from '@/domain/local/localGridTracking';
import { DEFAULT_KEYWORD_LIMIT } from '@/domain/rankings/trackedKeyword';
import { isPaying, SELF_SERVE_PLANS, SUBSCRIPTION_STATUS_INFO, type SelfServePlan, type WorkspaceBilling } from '@/domain/workspace/billing';
import { PLANS, planDefinition, usageLabel } from '@/domain/workspace/plans';
import { formatNumber, formatShortDate } from '@/lib/format/formatters';
import { ApiRequestError } from '@/lib/http/ApiClient';
import { useUrlParam } from '@/lib/hooks/useUrlParam';
import type { PaletteColor } from '@/lib/ui/paletteColor';
import { useWorkspace } from '../../workspace/WorkspaceProvider';
import styles from './PlanTab.module.scss';

const SALES_EMAIL = 'sales@seofied.com';
const EXTRA_SEAT_OPTIONS = [0, 1, 2, 3, 5, 10, 20].map((seats) => ({
  value: String(seats),
  label: seats ? `+ ${seats} extra seat${seats === 1 ? '' : 's'}` : 'No extra seats',
}));
const ENDED_STATUSES = new Set(['canceled', 'incomplete_expired']);
const STATUS_COLORS: Record<'success' | 'warning' | 'muted', PaletteColor> = { success: 'success', warning: 'danger', muted: 'muted' };

/** The workspace's plan, what it uses against the limits, what each plan includes, and (for admins) billing. */
export function PlanTab() {
  const { session, permissions } = useWorkspace();
  const { workspaceId } = session.membership;
  const isAdmin = permissions.canManageWorkspace;
  const plan = planDefinition(session.membership.plan);
  const usage = useWorkspaceUsageQuery(workspaceId).data;
  const billing = useWorkspaceBillingQuery(workspaceId, isAdmin).data;
  const [billingParam] = useUrlParam('billing');
  const seats = billing?.seats ?? null;

  return (
    <>
      {billingParam === 'success' ? (
        <NoticeBanner lead="Thank you.">Your subscription is being confirmed by Stripe; the plan updates here within a minute.</NoticeBanner>
      ) : null}
      <Card>
        <CardHeader title={`${plan.label} plan`} description={plan.priceLabel} action={billing ? <SubscriptionBadge billing={billing} /> : null} />
        <StatTileRow>
          <StatTile label="Clients" value={usage ? usageLabel(usage.clients, plan.clientLimit) : '—'} />
          <StatTile
            label="Seats (client viewers are free)"
            value={seats ? usageLabel(seats.used, seats.limit) : usage ? usageLabel(usage.seats, plan.seatLimit) : '—'}
          />
          <StatTile label="Tracked keywords per client" value={formatNumber(DEFAULT_KEYWORD_LIMIT)} />
          <StatTile label="Local grid points per client" value={formatNumber(DEFAULT_GRID_POINT_LIMIT)} />
          <StatTile label="Locations per client" value={formatNumber(DEFAULT_LOCATION_LIMIT)} />
        </StatTileRow>
        {billing?.enabled ? null : (
          <Text tone="muted">
            Need more for a client, or a different plan? Email <a href={`mailto:${SALES_EMAIL}`}>{SALES_EMAIL}</a> and we’ll raise the limit the same day.
          </Text>
        )}
      </Card>
      {isAdmin && billing?.enabled ? <BillingCard workspaceId={workspaceId} billing={billing} currentPlan={plan.key} /> : null}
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

function SubscriptionBadge({ billing }: { billing: WorkspaceBilling }) {
  if (!billing.subscription) return null;
  const info = SUBSCRIPTION_STATUS_INFO[billing.subscription.status];
  return <Badge color={STATUS_COLORS[info.tone]}>{info.label}</Badge>;
}

/** Subscribe through Stripe Checkout, or manage an existing subscription in the Customer Portal. */
function BillingCard({ workspaceId, billing, currentPlan }: { workspaceId: string; billing: WorkspaceBilling; currentPlan: string }) {
  const { checkout, portal } = useBillingMutations(workspaceId);
  const { showToast } = useToast();
  const [plan, setPlan] = useState<SelfServePlan>(currentPlan === 'growth' ? 'growth' : 'starter');
  const [extraSeats, setExtraSeats] = useState('0');
  const subscription = billing.subscription;
  // A live or recoverable subscription is managed in the portal; ended ones can subscribe again.
  const canManage = subscription !== null && (isPaying(subscription.status) || !ENDED_STATUSES.has(subscription.status));
  const fail = (error: unknown) => showToast(error instanceof ApiRequestError ? error.message : 'We couldn’t reach billing. Please try again.');
  const open = (result: { url: string }) => window.location.assign(result.url);

  if (currentPlan === 'enterprise' && !canManage) {
    return (
      <Card>
        <CardHeader title="Billing" description="Your Enterprise plan is invoiced by Seofied." />
        <Text variant="caption">
          For invoices, seats or plan changes, email <a href={`mailto:${SALES_EMAIL}`}>{SALES_EMAIL}</a>.
        </Text>
      </Card>
    );
  }

  if (canManage) {
    return (
      <Card>
        <CardHeader
          title="Billing"
          description={
            subscription?.currentPeriodEnd
              ? `${subscription.cancelAtPeriodEnd ? 'Ends' : 'Renews'} on ${formatShortDate(subscription.currentPeriodEnd)}${subscription.extraSeats ? ` · ${subscription.extraSeats} extra seats` : ''}.`
              : 'Managed in Stripe.'
          }
          action={
            <Button size="sm" onClick={() => portal.mutate(undefined, { onSuccess: open, onError: fail })} isBusy={portal.isPending}>
              Manage billing
            </Button>
          }
        />
        <Text variant="caption">Change plan or seats, update the card, download invoices or cancel — securely on Stripe.</Text>
        {subscription?.status === 'past_due' || subscription?.status === 'unpaid' ? (
          <NoticeBanner tone="warning" lead="Payment failed.">
            Update the card under Manage billing to keep the plan.
          </NoticeBanner>
        ) : null}
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Subscribe" description="Pay monthly by card through Stripe. Cancel any time; extra seats are billed per seat." />
      <div className={styles.subscribe}>
        <Select
          aria-label="Plan"
          value={plan}
          onChange={setPlan}
          options={SELF_SERVE_PLANS.map((key) => ({ value: key, label: `${planDefinition(key).label} · ${planDefinition(key).priceLabel}` }))}
        />
        <Select aria-label="Extra seats" value={extraSeats} onChange={setExtraSeats} options={EXTRA_SEAT_OPTIONS} />
        <Button
          variant="primary"
          onClick={() => checkout.mutate({ plan, extraSeats: Number(extraSeats) }, { onSuccess: open, onError: fail })}
          isBusy={checkout.isPending}
        >
          Continue to payment
        </Button>
      </div>
    </Card>
  );
}
