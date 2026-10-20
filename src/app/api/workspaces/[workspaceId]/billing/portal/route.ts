import { BillingService } from '@/server/billing/BillingService';
import { ServerConfig } from '@/server/config/ServerConfig';
import { NotConfiguredError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

/** Opens Stripe's Customer Portal (plan, seats, card, invoices, cancel) for the workspace. */
export const POST = new ApiRoute({ name: 'workspace.billing.portal', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{
  workspaceId: string;
}>(async ({ params, user, supabase, log, request }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  await new WorkspaceAccessGuard(supabase).requireAdmin(workspaceId, user.id);
  const stripe = ServerConfig.stripe;
  if (!stripe) throw new NotConfiguredError('Online billing isn’t set up.');
  return new BillingService(stripe, log).portal(supabase, workspaceId, request.nextUrl.origin);
});
