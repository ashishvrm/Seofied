import { exploreRequestSchema } from '@/domain/topics/topicMap';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';
import { loadClientProfileForEditor } from '@/server/clients/loadClientProfile';
import { TopicResearchService } from '@/server/topics/TopicResearchService';

export const maxDuration = 90;

/** Starts a topic map: the seed's card and its first branches. */
export const POST = new ApiRoute({
  name: 'topics.explore',
  auth: 'user',
  body: exploreRequestSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const client = await loadClientProfileForEditor(supabase, clientId);
  const result = await new TopicResearchService(await new AiProviderResolver(supabase).forClient(clientId, 'research')).explore(client, body.seed);
  log.info('Topic map started', { clientId, branches: result.children.length });
  return result;
});
