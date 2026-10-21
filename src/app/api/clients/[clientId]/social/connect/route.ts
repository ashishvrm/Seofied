import { z } from 'zod';
import { SOCIAL_PROVIDERS } from '@/domain/social/socialNetworks';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { BadRequestError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { redirectToNetwork, SocialConnectionService, socialRedirect } from '@/server/social/SocialConnectionService';

const querySchema = z.object({
  provider: z.enum(SOCIAL_PROVIDERS),
  returnTo: z
    .string()
    .startsWith('/')
    .refine((path) => !path.startsWith('//')),
});

/** Starts the LinkedIn or Meta sign-in that connects a client's pages (editors only). */
export const GET = new ApiRoute({ name: 'social.connect', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{ clientId: string }>(
  async ({ request, params, user, supabase, log }) => {
    const clientId = ClientAccessGuard.parseClientId(params.clientId);
    const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!query.success) throw new BadRequestError('Choose LinkedIn or Facebook & Instagram.');
    await new ClientAccessGuard(supabase).requireEditor(clientId);
    if (!SocialConnectionService.isConfigured(query.data.provider)) return socialRedirect(request.nextUrl.origin, query.data.returnTo, 'not_configured');
    const { url, sealedState } = new SocialConnectionService(supabase, log).begin({
      provider: query.data.provider,
      clientId,
      userId: user.id,
      origin: request.nextUrl.origin,
      returnTo: query.data.returnTo,
    });
    log.info('Social sign-in started', { clientId, provider: query.data.provider });
    return redirectToNetwork(url, sealedState);
  },
);
