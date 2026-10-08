import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ContentPieceStore } from '@/server/content/ContentPieceStore';
import { ContentWritingService } from '@/server/content/ContentWritingService';
import { parseContentRouteParams, type ContentRouteParams } from '@/server/content/contentRouteParams';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

/** Writes a first draft from the piece's brief. The editor saves it once the person has seen it. */
export const POST = new ApiRoute({
  name: 'content.draft',
  auth: 'user',
  rateLimit: { limit: 5, windowMs: 60_000 },
}).handle<ContentRouteParams>(async ({ params, supabase, log }) => {
  const { clientId, contentId } = parseContentRouteParams(params);
  const piece = await new ContentPieceStore(supabase).loadForEditing(clientId, contentId);
  const draft = await new ContentWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'writing')).writeFirstDraft(piece);
  log.info('First draft written', { clientId, contentId, characters: draft.html.length });
  return { html: draft.html };
});
