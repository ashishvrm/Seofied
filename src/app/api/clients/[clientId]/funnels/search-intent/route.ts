import { searchIntentRequestSchema } from '@/domain/funnels/funnelAdvice';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { loadClientProfileForEditor } from '@/server/clients/loadClientProfile';
import { FunnelAdvisor } from '@/server/funnels/FunnelAdvisor';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

/** Sorts the client's top search queries into awareness, consideration and conversion. */
export const POST = new ApiRoute({
  name: 'funnels.searchIntent',
  auth: 'user',
  body: searchIntentRequestSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const client = await loadClientProfileForEditor(supabase, clientId);
  const analysis = await new FunnelAdvisor(await new AiProviderResolver(supabase).forClient(clientId, 'research')).classifySearchIntent(client, body);
  log.info('Search intent classified', { clientId, queries: analysis.queries.length });
  return analysis;
});
