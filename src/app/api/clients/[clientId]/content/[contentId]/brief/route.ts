import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ContentPieceStore } from '@/server/content/ContentPieceStore';
import { ContentWritingService } from '@/server/content/ContentWritingService';
import { parseContentRouteParams, type ContentRouteParams } from '@/server/content/contentRouteParams';
import { ApiRoute } from '@/server/http/ApiRoute';

/** Builds a content piece's brief (outline, questions, length) with AI and saves it. */
export const POST = new ApiRoute({
  name: 'content.brief',
  auth: 'user',
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<ContentRouteParams>(async ({ params, supabase, log }) => {
  const { clientId, contentId } = parseContentRouteParams(params);
  const store = new ContentPieceStore(supabase);
  const piece = await store.loadForEditing(clientId, contentId);
  const brief = await new ContentWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'writing')).buildBrief(piece);
  await store.saveBrief(contentId, brief);
  log.info('Content brief built', { clientId, contentId, sections: brief.outline.length });
  return brief;
});
