import 'server-only';
import { z } from 'zod';
import { isPaying, SUBSCRIPTION_STATUSES, type SelfServePlan, type WorkspaceBilling } from '@/domain/workspace/billing';
import type { StripeSettings } from '@/server/config/ServerConfig';
import { ConflictError, UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { StripeApiError, StripeClient, type StripeSubscription } from './StripeClient';

const eventSchema = z.object({
  id: z.string().regex(/^evt_[A-Za-z0-9]+$/),
  type: z.string(),
  created: z.number(),
  data: z.object({ object: z.record(z.string(), z.unknown()) }),
});
export type StripeEvent = z.infer<typeof eventSchema>;

const SUBSCRIPTION_EVENTS = new Set(['customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted']);
const subscriptionRowSchema = z.object({
  stripe_customer_id: z.string(),
  status: z.enum(SUBSCRIPTION_STATUSES),
  plan: z.enum(['starter', 'growth', 'enterprise']),
  extra_seats: z.number(),
  current_period_end: z.string().nullable(),
  cancel_at_period_end: z.boolean(),
});

/**
 * Stripe billing for workspaces: Checkout to subscribe (a plan plus extra seats), the Customer
 * Portal to change or cancel, and webhooks that record the result. The webhook trusts only signed
 * events and re-reads the subscription from Stripe rather than the event's copy.
 */
export class BillingService {
  private readonly stripe: StripeClient;

  constructor(
    private readonly settings: StripeSettings,
    private readonly log: Logger,
    stripe?: StripeClient,
  ) {
    this.stripe = stripe ?? new StripeClient(settings.secretKey);
  }

  /** What the Plan tab shows: the subscription (admins only, by row level security) and the seats. */
  static async summary(supabase: ServerSupabase, workspaceId: string, enabled: boolean): Promise<WorkspaceBilling> {
    const [subscription, seats] = await Promise.all([
      supabase
        .from('workspace_subscriptions')
        .select('stripe_customer_id, status, plan, extra_seats, current_period_end, cancel_at_period_end')
        .eq('workspace_id', workspaceId)
        .maybeSingle(),
      supabase.rpc('workspace_seat_usage', { p_workspace_id: workspaceId }),
    ]);
    if (subscription.error || seats.error) throw new UpstreamError('We couldn’t load billing.', subscription.error ?? seats.error);
    const row = subscription.data ? subscriptionRowSchema.parse(subscription.data) : null;
    const usage = seats.data?.[0];
    return {
      enabled,
      subscription: row
        ? {
            status: row.status,
            plan: row.plan,
            extraSeats: row.extra_seats,
            currentPeriodEnd: row.current_period_end,
            cancelAtPeriodEnd: row.cancel_at_period_end,
          }
        : null,
      seats: { used: usage?.seats_used ?? 0, limit: usage?.seat_limit ?? null },
    };
  }

  /** A Checkout page for a new subscription. Workspaces already subscribed change plans in the portal. */
  async checkout(
    supabase: ServerSupabase,
    workspaceId: string,
    plan: SelfServePlan,
    extraSeats: number,
    email: string,
    appOrigin: string,
  ): Promise<{ url: string }> {
    const existing = await this.existingSubscription(supabase, workspaceId);
    if (existing && isPaying(existing.status)) throw new ConflictError('This workspace already has a subscription. Change it under Manage billing.');
    const lineItems = [
      { price: this.settings.prices[plan], quantity: 1 },
      ...(extraSeats > 0 ? [{ price: this.settings.prices.extraSeat, quantity: extraSeats }] : []),
    ];
    const session = await this.call(() =>
      this.stripe.createCheckoutSession(
        {
          mode: 'subscription',
          line_items: lineItems,
          client_reference_id: workspaceId,
          ...(existing ? { customer: existing.stripe_customer_id } : { customer_email: email }),
          subscription_data: { metadata: { workspace_id: workspaceId } },
          metadata: { workspace_id: workspaceId },
          allow_promotion_codes: true,
          billing_address_collection: 'auto',
          automatic_tax: { enabled: true },
          success_url: `${appOrigin}/settings?tab=plan&billing=success`,
          cancel_url: `${appOrigin}/settings?tab=plan`,
        },
        `checkout-${workspaceId}-${plan}-${extraSeats}-${Math.floor(Date.now() / 60_000)}`,
      ),
    );
    this.log.info('Checkout started', { workspaceId, plan, extraSeats });
    return { url: session.url };
  }

  /** Stripe's Customer Portal: change plan or seats, update the card, see invoices, cancel. */
  async portal(supabase: ServerSupabase, workspaceId: string, appOrigin: string): Promise<{ url: string }> {
    const existing = await this.existingSubscription(supabase, workspaceId);
    if (!existing) throw new ConflictError('This workspace doesn’t have a subscription yet.');
    return this.call(() => this.stripe.createPortalSession(existing.stripe_customer_id, `${appOrigin}/settings?tab=plan`));
  }

  /** Applies a verified webhook event. Returns what happened, for the log. */
  async handleEvent(jobSupabase: ServerSupabase, jobSecret: string, rawEvent: unknown): Promise<string> {
    const event = eventSchema.parse(rawEvent);
    const object = event.data.object;
    let subscriptionId: string | null = null;
    if (event.type === 'checkout.session.completed' && object.mode === 'subscription' && typeof object.subscription === 'string')
      subscriptionId = object.subscription;
    else if (SUBSCRIPTION_EVENTS.has(event.type) && typeof object.id === 'string') subscriptionId = object.id;
    if (!subscriptionId) return `ignored ${event.type}`;

    const subscription = await this.call(() => this.stripe.subscription(subscriptionId));
    const workspaceId = subscription.metadata.workspace_id;
    if (!workspaceId || !z.uuid().safeParse(workspaceId).success) return `ignored ${event.type}: no workspace on the subscription`;
    const applied = this.toWorkspacePlan(subscription);
    const { data, error } = await jobSupabase.rpc('job_apply_subscription_event', {
      p_job_secret: jobSecret,
      p_event_id: event.id,
      p_event_type: event.type,
      p_event_created: new Date(event.created * 1000).toISOString(),
      p_workspace_id: workspaceId,
      p_customer_id: subscription.customer,
      p_subscription_id: subscription.id,
      p_status: SUBSCRIPTION_STATUSES.includes(subscription.status as never) ? subscription.status : 'incomplete',
      p_plan: applied.plan,
      p_extra_seats: applied.extraSeats,
      p_current_period_end: applied.currentPeriodEnd ?? undefined,
      p_cancel_at_period_end: subscription.cancel_at_period_end,
    });
    if (error) throw new UpstreamError('We couldn’t record the subscription.', error);
    this.log.info('Subscription event', { eventId: event.id, type: event.type, workspaceId, status: subscription.status, plan: applied.plan, applied: data });
    return data ? `applied ${event.type}` : `skipped ${event.type} (already applied or older)`;
  }

  /** Which plan and how many extra seats a subscription's items pay for. */
  toWorkspacePlan(subscription: StripeSubscription): { plan: SelfServePlan; extraSeats: number; currentPeriodEnd: string | null } {
    const { prices } = this.settings;
    const items = subscription.items.data;
    const plan: SelfServePlan = items.some((item) => item.price.id === prices.growth) ? 'growth' : 'starter';
    const extraSeats = items.filter((item) => item.price.id === prices.extraSeat).reduce((sum, item) => sum + item.quantity, 0);
    const periodEnd = subscription.current_period_end ?? items[0]?.current_period_end ?? null;
    return { plan, extraSeats, currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000).toISOString() : null };
  }

  private async existingSubscription(supabase: ServerSupabase, workspaceId: string) {
    const { data, error } = await supabase.from('workspace_subscriptions').select('stripe_customer_id, status').eq('workspace_id', workspaceId).maybeSingle();
    if (error) throw new UpstreamError('We couldn’t load billing.', error);
    return data ? z.object({ stripe_customer_id: z.string(), status: z.enum(SUBSCRIPTION_STATUSES) }).parse(data) : null;
  }

  private async call<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof StripeApiError) throw new UpstreamError(`Stripe: ${error.message}`, error);
      throw error;
    }
  }
}
