import type { PlanKey } from './plans';

/** Plans bought online; Enterprise is arranged with sales. */
export const SELF_SERVE_PLANS = ['starter', 'growth'] as const satisfies readonly PlanKey[];
export type SelfServePlan = (typeof SELF_SERVE_PLANS)[number];

export const MAX_EXTRA_SEATS = 500;

export const SUBSCRIPTION_STATUSES = ['incomplete', 'incomplete_expired', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'paused'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUBSCRIPTION_STATUS_INFO: Record<SubscriptionStatus, { label: string; tone: 'success' | 'warning' | 'muted' }> = {
  trialing: { label: 'Trial', tone: 'success' },
  active: { label: 'Active', tone: 'success' },
  past_due: { label: 'Payment overdue', tone: 'warning' },
  unpaid: { label: 'Unpaid', tone: 'warning' },
  incomplete: { label: 'Awaiting payment', tone: 'warning' },
  incomplete_expired: { label: 'Expired', tone: 'muted' },
  canceled: { label: 'Cancelled', tone: 'muted' },
  paused: { label: 'Paused', tone: 'muted' },
};

/** Whether the subscription still pays for its plan (Stripe's grace period included). */
export function isPaying(status: SubscriptionStatus): boolean {
  return status === 'active' || status === 'trialing' || status === 'past_due';
}

export type WorkspaceSubscription = {
  status: SubscriptionStatus;
  plan: PlanKey;
  extraSeats: number;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

/** What Settings → Plan shows about billing. */
export type WorkspaceBilling = {
  /** False until Stripe is configured on the server (then plans are changed through sales). */
  enabled: boolean;
  subscription: WorkspaceSubscription | null;
  seats: { used: number; limit: number | null };
};
