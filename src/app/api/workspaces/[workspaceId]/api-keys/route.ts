import { z } from 'zod';
import { ApiRoute } from '@/server/http/ApiRoute';
import { ApiKeyService } from '@/server/workspace/ApiKeyService';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const createKeySchema = z.object({
  name: z.string().trim().min(1, 'Name the key.').max(80),
  environment: z.enum(['live', 'test']),
});

/** Settings → API: creates a key and returns it once. Admins only. */
export const POST = new ApiRoute({ name: 'workspace.apiKey.create', auth: 'user', body: createKeySchema, rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{
  workspaceId: string;
}>(async ({ params, body, user, supabase, log }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  await new WorkspaceAccessGuard(supabase).requireAdmin(workspaceId, user.id);
  return new ApiKeyService(supabase, log).create(workspaceId, body.name, body.environment, user.id);
});
