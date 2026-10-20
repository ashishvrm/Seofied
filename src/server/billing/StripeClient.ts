import 'server-only';
import { z } from 'zod';

const API = 'https://api.stripe.com/v1';
const TIMEOUT_MS = 20_000;

type FormValue = string | number | boolean | null | undefined | FormValue[] | { [key: string]: FormValue };

export class StripeApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'StripeApiError';
  }
}

const subscriptionSchema = z.object({
  id: z.string(),
  customer: z.string(),
  status: z.string(),
  cancel_at_period_end: z.boolean().default(false),
  current_period_end: z.number().nullish(),
  metadata: z.record(z.string(), z.string()).default({}),
  items: z.object({
    data: z.array(z.object({ quantity: z.number().default(1), price: z.object({ id: z.string() }), current_period_end: z.number().nullish() })),
  }),
});
export type StripeSubscription = z.infer<typeof subscriptionSchema>;

/**
 * The few Stripe API calls billing needs (Checkout, the Customer Portal, reading a subscription),
 * over plain HTTPS with the secret key — form-encoded as Stripe expects, with idempotency keys on
 * creates.
 */
export class StripeClient {
  constructor(
    private readonly secretKey: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  async createCheckoutSession(params: Record<string, FormValue>, idempotencyKey: string): Promise<{ id: string; url: string }> {
    return z.object({ id: z.string(), url: z.url() }).parse(await this.request('POST', '/checkout/sessions', params, idempotencyKey));
  }

  async createPortalSession(customerId: string, returnUrl: string): Promise<{ url: string }> {
    return z.object({ url: z.url() }).parse(await this.request('POST', '/billing_portal/sessions', { customer: customerId, return_url: returnUrl }));
  }

  async subscription(subscriptionId: string): Promise<StripeSubscription> {
    return subscriptionSchema.parse(await this.request('GET', `/subscriptions/${encodeURIComponent(subscriptionId)}`));
  }

  static parseSubscription(value: unknown): StripeSubscription {
    return subscriptionSchema.parse(value);
  }

  private async request(method: 'GET' | 'POST', path: string, params: Record<string, FormValue> = {}, idempotencyKey?: string): Promise<unknown> {
    const body = method === 'POST' ? formEncode(params) : undefined;
    const response = await this.fetcher(`${API}${path}`, {
      method,
      body,
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        authorization: `Bearer ${this.secretKey}`,
        ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}),
        ...(idempotencyKey ? { 'idempotency-key': idempotencyKey } : {}),
      },
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
    if (!response.ok) throw new StripeApiError(payload.error?.message ?? `Stripe answered ${response.status}.`, response.status);
    return payload;
  }
}

/** `{ line_items: [{ price: 'p', quantity: 1 }] }` → `line_items[0][price]=p&line_items[0][quantity]=1`. */
export function formEncode(params: Record<string, FormValue>): string {
  const pairs: string[] = [];
  const add = (key: string, value: FormValue) => {
    if (value === null || value === undefined) return;
    if (Array.isArray(value)) value.forEach((item, index) => add(`${key}[${index}]`, item));
    else if (typeof value === 'object') Object.entries(value).forEach(([child, item]) => add(`${key}[${child}]`, item));
    else pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  };
  Object.entries(params).forEach(([key, value]) => add(key, value));
  return pairs.join('&');
}
