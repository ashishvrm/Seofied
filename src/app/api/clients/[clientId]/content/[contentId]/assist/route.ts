import { z } from 'zod';
import { WRITING_ASSISTS } from '@/domain/content/writingAssist';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ContentPieceStore } from '@/server/content/ContentPieceStore';
import { ContentWritingService } from '@/server/content/ContentWritingService';
import { parseContentRouteParams, type ContentRouteParams } from '@/server/content/contentRouteParams';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

const assistSchema = z.object({
  assist: z.enum(WRITING_ASSISTS),
  draftText: z.string().max(60_000).default(''),
});

/** Writes one addition for the draft in the editor (FAQ, sources, more depth or internal links). */
export const POST = new ApiRoute({
  name: 'content.assist',
  auth: 'user',
  body: assistSchema,
  rateLimit: { limit: 20, windowMs: 60_000 },
}).handle<ContentRouteParams>(async ({ params, body, supabase, log }) => {
  const { clientId, contentId } = parseContentRouteParams(params);
  const store = new ContentPieceStore(supabase);
  const [piece, knownPagePaths] = await Promise.all([store.loadForEditing(clientId, contentId), store.knownPagePaths(clientId)]);
  const addition = await new ContentWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'writing')).assist(
    piece,
    body.assist,
    body.draftText,
    knownPagePaths,
  );
  log.info('Writing assist completed', { clientId, contentId, assist: body.assist });
  return { html: addition.html };
});
