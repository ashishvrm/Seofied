import { z } from 'zod';
import { GOOGLE_PRODUCTS } from '@/domain/integrations/googleProducts';
import { GoogleConnectionService } from '@/server/google/GoogleConnectionService';
import { GoogleOAuthClient } from '@/server/google/GoogleOAuthClient';
import { redirectToGoogle, redirectWithOutcome, safeReturnPath } from '@/server/google/googleRedirects';
import { BadRequestError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { WorkspaceAccessGuard } from '@/server/workspace/WorkspaceAccessGuard';

const querySchema = z.object({
  workspaceId: z.uuid(),
  products: z
    .string()
    .transform((value) => value.split(',').filter(Boolean))
    .pipe(z.array(z.enum(GOOGLE_PRODUCTS)).min(1)),
});

/** Starts the Google sign-in for a workspace (admins only). */
export const GET = new ApiRoute({ name: 'google.connect', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle(
  async ({ request, user, supabase, log }) => {
    const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success) throw new BadRequestError('Choose which Google products to connect.');
    const returnTo = safeReturnPath(request.nextUrl.searchParams.get('returnTo'));
    await new WorkspaceAccessGuard(supabase).requireAdmin(parsed.data.workspaceId, user.id);
    if (!GoogleOAuthClient.isConfigured) return redirectWithOutcome(request.nextUrl.origin, returnTo, 'not_configured');
    const { url, sealedState } = new GoogleConnectionService(supabase).begin({
      workspaceId: parsed.data.workspaceId,
      userId: user.id,
      products: [...new Set(parsed.data.products)],
      origin: request.nextUrl.origin,
      returnTo,
    });
    log.info('Google sign-in started', { workspaceId: parsed.data.workspaceId, products: parsed.data.products });
    return redirectToGoogle(url, sealedState);
  },
);
