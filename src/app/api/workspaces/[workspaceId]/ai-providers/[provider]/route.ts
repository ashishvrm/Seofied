import { z } from 'zod';
import { MODEL_NAME_PATTERN } from '@/domain/ai/aiProviders';
import { ApiRoute } from '@/server/http/ApiRoute';
import { AiProviderSettingsService } from '@/server/workspace/AiProviderSettingsService';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const changeSchema = z.object({
  apiKey: z.string().trim().min(8, 'That key looks too short.').max(500).nullable().optional(),
  enabled: z.boolean().optional(),
  model: z.string().trim().regex(MODEL_NAME_PATTERN, 'Use the model’s id, e.g. claude-sonnet-5-5.').optional(),
});

/** Settings → AI providers: saves a provider's key (encrypted), model and on/off switch. Admins only. */
export const PUT = new ApiRoute({ name: 'workspace.aiProvider.save', auth: 'user', body: changeSchema, rateLimit: { limit: 20, windowMs: 60_000 } }).handle<{
  workspaceId: string;
  provider: string;
}>(async ({ params, body, user, supabase, log }) => {
  const workspaceId = WorkspaceAccessGuard.parseWorkspaceId(params.workspaceId);
  await new WorkspaceAccessGuard(supabase).requireAdmin(workspaceId, user.id);
  await new AiProviderSettingsService(supabase, log).save(workspaceId, AiProviderSettingsService.parseProvider(params.provider), body);
  return { saved: true };
});
