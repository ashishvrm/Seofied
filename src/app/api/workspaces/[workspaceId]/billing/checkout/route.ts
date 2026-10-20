import { z } from 'zod';
import { MAX_EXTRA_SEATS, SELF_SERVE_PLANS } from '@/domain/workspace/billing';
import { BillingService } from '@/server/billing/BillingService';
import { ServerConfig } from '@/server/config/ServerConfig';
import { NotConfiguredError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const checkoutSchema = z.object({ plan: z.enum(SELF_SERVE_PLANS), extraSeats: z.number().int().min(0).max(MAX_EXTRA_SEATS) });

/** Starts Stripe Checkout for a plan (and extra seats); returns the page to send the admin to. */
export const POST = new ApiRoute({
  name: 'workspace.billing.checkout',
  auth: 'user',
  body: checkoutSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{
  workspaceId: string;
}>(async ({ params, body, user, supabase, log, request }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  await new WorkspaceAccessGuard(supabase).requireAdmin(workspaceId, user.id);
  const stripe = ServerConfig.stripe;
  if (!stripe) throw new NotConfiguredError('Online billing isn’t set up. Contact sales to change plan.');
  return new BillingService(stripe, log).checkout(supabase, workspaceId, body.plan, body.extraSeats, user.email ?? '', request.nextUrl.origin);
});
