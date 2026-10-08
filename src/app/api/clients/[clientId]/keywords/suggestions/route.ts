import { z } from 'zod';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';
import { KeywordSuggestionService } from '@/server/keywords/KeywordSuggestionService';

const suggestionRequestSchema = z.object({ focus: z.string().trim().max(120).optional() });

/** AI suggestions for new keywords to track. */
export const POST = new ApiRoute({
  name: 'keywords.suggest',
  auth: 'user',
  body: suggestionRequestSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  await new ClientAccessGuard(supabase).requireEditor(clientId);
  const keywords = await new KeywordSuggestionService(await new AiProviderResolver(supabase).forClient(clientId, 'research'), supabase).suggest(
    clientId,
    body.focus || undefined,
  );
  log.info('Keyword suggestions generated', { clientId, count: keywords.length });
  return { keywords };
});
