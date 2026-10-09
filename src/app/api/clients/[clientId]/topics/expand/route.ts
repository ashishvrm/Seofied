import { expandRequestSchema } from '@/domain/topics/topicMap';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';
import { loadClientProfileForEditor } from '@/server/clients/loadClientProfile';
import { TopicResearchService } from '@/server/topics/TopicResearchService';

export const maxDuration = 90;

/** Grows one branch of a topic map a level deeper. */
export const POST = new ApiRoute({
  name: 'topics.expand',
  auth: 'user',
  body: expandRequestSchema,
  rateLimit: { limit: 40, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const client = await loadClientProfileForEditor(supabase, clientId);
  const result = await new TopicResearchService(await new AiProviderResolver(supabase).forClient(clientId, 'research')).expand(
    client,
    body.path,
    body.existing,
  );
  log.info('Topic branch expanded', { clientId, depth: body.path.length, branches: result.children.length });
  return result;
});
