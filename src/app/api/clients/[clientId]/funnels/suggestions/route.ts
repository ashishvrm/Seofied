import { funnelSuggestionRequestSchema } from '@/domain/funnels/funnelAdvice';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { loadClientProfileForEditor } from '@/server/clients/loadClientProfile';
import { FunnelAdvisor } from '@/server/funnels/FunnelAdvisor';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

/** Funnels the AI suggests from the metrics this client actually has. */
export const POST = new ApiRoute({
  name: 'funnels.suggest',
  auth: 'user',
  body: funnelSuggestionRequestSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const client = await loadClientProfileForEditor(supabase, clientId);
  const suggestions = await new FunnelAdvisor(await new AiProviderResolver(supabase).forClient(clientId, 'research')).suggest(client, body);
  log.info('Funnel suggestions generated', { clientId, count: suggestions.length });
  return { suggestions };
});
