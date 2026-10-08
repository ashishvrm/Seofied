import { z } from 'zod';
import { MODEL_NAME_PATTERN } from '@/domain/ai/aiProviders';
import { ApiRoute } from '@/server/http/ApiRoute';
import { AiProviderSettingsService } from '@/server/workspace/AiProviderSettingsService';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const testSchema = z.object({
  /** A key being entered; without it the stored key is tested. */
  apiKey: z.string().trim().min(8).max(500).optional(),
  model: z.string().trim().regex(MODEL_NAME_PATTERN).optional(),
});

/** Settings → AI providers: checks a key works with a one-word prompt. Admins only. */
export const POST = new ApiRoute({ name: 'workspace.aiProvider.test', auth: 'user', body: testSchema, rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{
  workspaceId: string;
  provider: string;
}>(async ({ params, body, user, supabase, log }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  await new WorkspaceAccessGuard(supabase).requireAdmin(workspaceId, user.id);
  return new AiProviderSettingsService(supabase, log).test(workspaceId, AiProviderSettingsService.parseProvider(params.provider), body.apiKey, body.model);
});
