import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { BillingService } from './BillingService';
import { formEncode, StripeClient, type StripeSubscription } from './StripeClient';
import { InvalidSignatureError, verifyStripeSignature } from './StripeSignature';

const SECRET = 'whsec_test';
const NOW = Date.parse('2026-10-20T12:00:00Z');
const sign = (body: string, timestamp = NOW / 1000, secret = SECRET) =>
  `t=${timestamp},v1=${createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')}`;

describe('verifyStripeSignature', () => {
  const body = '{"id":"evt_1"}';

  it('accepts a correctly signed, recent event (any of several v1 signatures)', () => {
    expect(() => verifyStripeSignature(body, sign(body), SECRET, NOW)).not.toThrow();
    expect(() => verifyStripeSignature(body, `${sign(body, NOW / 1000, 'old_secret')},v1=${sign(body).split('v1=')[1]}`, SECRET, NOW)).not.toThrow();
  });

  it('refuses tampered, foreign, stale and malformed signatures', () => {
    for (const [header, at] of [
      [sign('{"id":"evt_2"}'), NOW],
      [sign(body, NOW / 1000, 'whsec_other'), NOW],
      [sign(body, NOW / 1000 - 301), NOW],
      ['t=abc,v1=00', NOW],
      ['nonsense', NOW],
      [null, NOW],
    ] as const) {
      expect(() => verifyStripeSignature(body, header, SECRET, at)).toThrow(InvalidSignatureError);
    }
  });
});

describe('formEncode', () => {
  it('encodes nested objects and arrays the way Stripe reads them', () => {
    expect(formEncode({ mode: 'subscription', line_items: [{ price: 'price_1', quantity: 2 }], metadata: { workspace_id: 'w 1' }, skip: undefined })).toBe(
      'mode=subscription&line_items%5B0%5D%5Bprice%5D=price_1&line_items%5B0%5D%5Bquantity%5D=2&metadata%5Bworkspace_id%5D=w%201',
    );
  });
});

const SETTINGS = { secretKey: 'sk_test_x', webhookSecret: SECRET, prices: { starter: 'price_starter', growth: 'price_growth', extraSeat: 'price_seat' } };
const WORKSPACE = '11111111-1111-4111-8111-111111111111';
const log = { info: vi.fn(), warn: vi.fn() } as unknown as Logger;

const subscription = (overrides: Partial<StripeSubscription> = {}): StripeSubscription => ({
  id: 'sub_1',
  customer: 'cus_1',
  status: 'active',
  cancel_at_period_end: false,
  current_period_end: null,
  metadata: { workspace_id: WORKSPACE },
  items: {
    data: [
      { quantity: 1, price: { id: 'price_growth' }, current_period_end: 1_793_000_000 },
      { quantity: 3, price: { id: 'price_seat' }, current_period_end: 1_793_000_000 },
    ],
  },
  ...overrides,
});

function service(stripeSubscription = subscription()) {
  const stripe = {
    subscription: vi.fn(async () => stripeSubscription),
    createCheckoutSession: vi.fn(async () => ({ id: 'cs_1', url: 'https://checkout.stripe.com/c/cs_1' })),
    createPortalSession: vi.fn(async () => ({ url: 'https://billing.stripe.com/p/1' })),
  } as unknown as StripeClient;
  return { billing: new BillingService(SETTINGS, log, stripe), stripe };
}

const supabaseWith = (existing: unknown, rpcData: unknown = true) => {
  const rpc = vi.fn(async () => ({ data: rpcData, error: null }));
  const maybeSingle = vi.fn(async () => ({ data: existing, error: null }));
  const chain = { select: () => chain, eq: () => chain, maybeSingle };
  return { supabase: { from: () => chain, rpc } as unknown as ServerSupabase, rpc };
};

describe('BillingService', () => {
  it('reads the plan, extra seats and period end from the subscription items', () => {
    expect(service().billing.toWorkspacePlan(subscription())).toEqual({
      plan: 'growth',
      extraSeats: 3,
      currentPeriodEnd: new Date(1_793_000_000_000).toISOString(),
    });
  });

  it('applies subscription events after re-reading the subscription from Stripe', async () => {
    const { billing, stripe } = service();
    const { supabase, rpc } = supabaseWith(null);
    const outcome = await billing.handleEvent(supabase, 'job-secret', {
      id: 'evt_9',
      type: 'customer.subscription.updated',
      created: 1_792_000_000,
      data: { object: { id: 'sub_1', status: 'canceled' } },
    });
    expect(outcome).toBe('applied customer.subscription.updated');
    expect(stripe.subscription).toHaveBeenCalledWith('sub_1');
    expect(rpc).toHaveBeenCalledWith(
      'job_apply_subscription_event',
      expect.objectContaining({ p_event_id: 'evt_9', p_workspace_id: WORKSPACE, p_status: 'active', p_plan: 'growth', p_extra_seats: 3 }),
    );
  });

  it('handles completed checkouts and ignores unrelated or unattributed events', async () => {
    const { supabase } = supabaseWith(null);
    expect(
      await service().billing.handleEvent(supabase, 's', {
        id: 'evt_1',
        type: 'checkout.session.completed',
        created: 1,
        data: { object: { mode: 'subscription', subscription: 'sub_1' } },
      }),
    ).toBe('applied checkout.session.completed');
    expect(await service().billing.handleEvent(supabase, 's', { id: 'evt_2', type: 'invoice.paid', created: 1, data: { object: {} } })).toBe(
      'ignored invoice.paid',
    );
    const orphan = service(subscription({ metadata: {} }));
    expect(
      await orphan.billing.handleEvent(supabase, 's', { id: 'evt_3', type: 'customer.subscription.created', created: 1, data: { object: { id: 'sub_1' } } }),
    ).toMatch(/no workspace/);
  });

  it('starts Checkout with the plan, extra seats and the workspace attached', async () => {
    const { billing, stripe } = service();
    const { supabase } = supabaseWith(null);
    expect(await billing.checkout(supabase, WORKSPACE, 'growth', 2, 'admin@agency.test', 'https://app.test')).toEqual({
      url: 'https://checkout.stripe.com/c/cs_1',
    });
    const [params] = vi.mocked(stripe.createCheckoutSession).mock.calls[0];
    expect(params).toMatchObject({
      mode: 'subscription',
      client_reference_id: WORKSPACE,
      customer_email: 'admin@agency.test',
      line_items: [
        { price: 'price_growth', quantity: 1 },
        { price: 'price_seat', quantity: 2 },
      ],
      subscription_data: { metadata: { workspace_id: WORKSPACE } },
      success_url: 'https://app.test/settings?tab=plan&billing=success',
    });
  });

  it('sends subscribed workspaces to the portal instead of a second subscription', async () => {
    const { billing } = service();
    const { supabase } = supabaseWith({ stripe_customer_id: 'cus_1', status: 'active' });
    await expect(billing.checkout(supabase, WORKSPACE, 'starter', 0, 'a@b.test', 'https://app.test')).rejects.toThrow(/Manage billing/);
    expect(await billing.portal(supabase, WORKSPACE, 'https://app.test')).toEqual({ url: 'https://billing.stripe.com/p/1' });
    await expect(billing.portal(supabaseWith(null).supabase, WORKSPACE, 'https://app.test')).rejects.toThrow(/doesn’t have a subscription/);
  });
});

describe('StripeClient', () => {
  it('sends form-encoded requests with the key and idempotency key, and explains Stripe errors', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ id: 'cs_1', url: 'https://checkout.stripe.com/c/1' }), { status: 200 }));
    await new StripeClient('sk_test_x', fetcher).createCheckoutSession({ mode: 'subscription' }, 'key-1');
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.stripe.com/v1/checkout/sessions');
    expect(init.headers).toMatchObject({ authorization: 'Bearer sk_test_x', 'idempotency-key': 'key-1', 'content-type': 'application/x-www-form-urlencoded' });
    const failing = vi.fn(async () => new Response(JSON.stringify({ error: { message: 'No such price' } }), { status: 400 }));
    await expect(new StripeClient('sk', failing).subscription('sub_1')).rejects.toThrow('No such price');
  });
});
