import 'server-only';
import { z } from 'zod';
import { NotFoundError } from '@/server/http/ApiError';

export type ContentRouteParams = { clientId: string; contentId: string };

const contentRouteParamsSchema = z.object({ clientId: z.uuid(), contentId: z.uuid() });

/** Validates /api/clients/[clientId]/content/[contentId] segments. */
export function parseContentRouteParams(params: ContentRouteParams): ContentRouteParams {
  const parsed = contentRouteParamsSchema.safeParse(params);
  if (!parsed.success) throw new NotFoundError('That content piece doesn’t exist.');
  return parsed.data;
}
