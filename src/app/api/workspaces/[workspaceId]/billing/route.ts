import { BillingService } from '@/server/billing/BillingService';
import { ServerConfig } from '@/server/config/ServerConfig';
import { ApiRoute } from '@/server/http/ApiRoute';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

/** Settings → Plan: whether self-serve billing is on, the subscription and the seats used. Admins only. */
export const GET = new ApiRoute({ name: 'workspace.billing.summary', auth: 'user' }).handle<{ workspaceId: string }>(async ({ params, user, supabase }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  await new WorkspaceAccessGuard(supabase).requireAdmin(workspaceId, user.id);
  return BillingService.summary(supabase, workspaceId, ServerConfig.stripe !== null);
});
