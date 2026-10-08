import { z } from 'zod';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientSetupAdvisor } from '@/server/clients/ClientSetupAdvisor';
import { ForbiddenError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const briefSchema = z.object({
  name: z.string().trim().min(1).max(120),
  primaryDomain: z.string().trim().min(3).max(253),
  industry: z.string().trim().max(80).default(''),
  markets: z.array(z.string().trim().max(60)).max(20).default([]),
});

/** Onboarding: suggests competitors and topics for a client being added. */
export const POST = new ApiRoute({ name: 'workspace.clientSetup', auth: 'user', body: briefSchema, rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{
  workspaceId: string;
}>(async ({ params, body, user, supabase }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  if ((await new WorkspaceAccessGuard(supabase).role(workspaceId, user.id)) === 'client_viewer') throw new ForbiddenError('Client viewers can’t add clients.');
  const generator = await new AiProviderResolver(supabase).forWorkspace(workspaceId, 'research');
  return new ClientSetupAdvisor(generator).advise(body);
});
