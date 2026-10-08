import { researchRequestSchema } from '@/domain/writer/articlePlan';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ArticleResearchService } from '@/server/content/ArticleResearchService';
import { WritingClientStore } from '@/server/content/WritingClientStore';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 90;

/** AI research for a new article: questions people ask, gaps to own, terms, sources and angles. */
export const POST = new ApiRoute({
  name: 'writer.research',
  auth: 'user',
  body: researchRequestSchema,
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const client = await new WritingClientStore(supabase).loadForEditing(clientId);
  const research = await new ArticleResearchService(await new AiProviderResolver(supabase).forClient(clientId, 'research')).research(
    client,
    body.topic,
    body.keyword,
  );
  log.info('Article research done', { clientId, angles: research.angles.length });
  return research;
});
