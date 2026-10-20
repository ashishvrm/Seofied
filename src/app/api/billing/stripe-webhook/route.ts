import { BillingService } from '@/server/billing/BillingService';
import { InvalidSignatureError, verifyStripeSignature } from '@/server/billing/StripeSignature';
import { ServerConfig } from '@/server/config/ServerConfig';
import { BadRequestError, NotConfiguredError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { createJobSupabase } from '@/server/supabase/createJobSupabase';

const MAX_EVENT_BYTES = 512 * 1024;

/**
 * Stripe's webhook (subscription created, changed or cancelled; checkout completed). Only events
 * signed with STRIPE_WEBHOOK_SECRET are accepted; each is applied once by a secret-gated function.
 */
export const POST = new ApiRoute({ name: 'billing.stripeWebhook', auth: 'none', rateLimit: { limit: 300, windowMs: 60_000 } }).handle(
  async ({ request, log }) => {
    const stripe = ServerConfig.stripe;
    const jobSecret = ServerConfig.cronSecret;
    if (!stripe || !jobSecret) throw new NotConfiguredError('Billing isn’t set up on this server.');
    if (Number(request.headers.get('content-length')) > MAX_EVENT_BYTES) throw new BadRequestError('The event is too large.');
    const rawBody = await request.text();
    if (rawBody.length > MAX_EVENT_BYTES) throw new BadRequestError('The event is too large.');
    try {
      verifyStripeSignature(rawBody, request.headers.get('stripe-signature'), stripe.webhookSecret);
    } catch (error) {
      if (error instanceof InvalidSignatureError) throw new BadRequestError(error.message);
      throw error;
    }
    const outcome = await new BillingService(stripe, log).handleEvent(createJobSupabase(), jobSecret, JSON.parse(rawBody));
    return { received: true, outcome };
  },
);
