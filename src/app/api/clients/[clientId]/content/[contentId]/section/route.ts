import { isFaqHeading, sectionRequestSchema } from '@/domain/writer/articlePlan';
import { AiProviderResolver } from '@/server/ai/AiProviderResolver';
import { ContentPieceStore } from '@/server/content/ContentPieceStore';
import { ContentWritingService } from '@/server/content/ContentWritingService';
import { parseContentRouteParams, type ContentRouteParams } from '@/server/content/contentRouteParams';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

/** Writes, rewrites, shortens or lengthens one section of the piece's outline. */
export const POST = new ApiRoute({
  name: 'content.section',
  auth: 'user',
  body: sectionRequestSchema,
  rateLimit: { limit: 30, windowMs: 60_000 },
}).handle<ContentRouteParams>(async ({ params, body, supabase, log }) => {
  const { clientId, contentId } = parseContentRouteParams(params);
  const piece = await new ContentPieceStore(supabase).loadForEditing(clientId, contentId);
  const heading = piece.briefOutline[body.sectionIndex];
  if (!heading) throw new NotFoundError('That section isn’t in the outline any more.');
  const section = await new ContentWritingService(await new AiProviderResolver(supabase).forClient(clientId, 'writing')).writeSection(
    piece,
    { heading, targetWords: body.targetWords, isFirst: body.sectionIndex === 0, isFaq: isFaqHeading(heading) },
    { tone: body.tone, audience: body.audience },
    { mode: body.mode, currentHtml: body.currentHtml },
  );
  log.info('Article section written', { clientId, contentId, sectionIndex: body.sectionIndex, mode: body.mode });
  return { html: section.html };
});
