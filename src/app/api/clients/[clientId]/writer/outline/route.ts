import { outlineRequestSchema } from '@/domain/writer/articlePlan';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ArticleResearchService } from '@/server/content/ArticleResearchService';
import { WritingClientStore } from '@/server/content/WritingClientStore';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 90;

/** An article outline for the chosen angle, tone and audience, with a word budget per section. */
export const POST = new ApiRoute({
  name: 'writer.outline',
  auth: 'user',
  body: outlineRequestSchema,
  rateLimit: { limit: 15, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const client = await new WritingClientStore(supabase).loadForEditing(clientId);
  const sections = await new ArticleResearchService(await new AiProviderResolver(supabase).forClient(clientId, 'writing')).outline(client, body);
  log.info('Article outlined', { clientId, sections: sections.length });
  return { sections };
});
