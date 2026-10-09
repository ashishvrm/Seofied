import { contentInsightRequestSchema } from '@/domain/content/contentInsights';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ContentInsightService } from '@/server/content/ContentInsightService';
import { ContentPieceStore } from '@/server/content/ContentPieceStore';
import { parseContentRouteParams, type ContentRouteParams } from '@/server/content/contentRouteParams';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

/** AI suggestions for one area of a draft (and keyword ideas for Search fit). */
export const POST = new ApiRoute({
  name: 'content.insights',
  auth: 'user',
  body: contentInsightRequestSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle<ContentRouteParams>(async ({ params, body, supabase, log }) => {
  const { clientId, contentId } = parseContentRouteParams(params);
  const piece = await new ContentPieceStore(supabase).loadForEditing(clientId, contentId);
  const insight = await new ContentInsightService(await new AiProviderResolver(supabase).forClient(clientId, 'writing')).review(piece, body);
  log.info('Content insights generated', { clientId, contentId, dimension: body.dimension, keywordIdeas: insight.keywordIdeas.length });
  return insight;
});
