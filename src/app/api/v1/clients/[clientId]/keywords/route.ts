import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { ApiRoute } from '@/server/http/ApiRoute';
import { PublicApiService } from '@/server/publicApi/PublicApiService';

/** Public API: the keywords tracked for one client. */
export const GET = new ApiRoute({ name: 'v1.keywords', auth: 'none', rateLimit: { limit: 120, windowMs: 60_000 } }).handle<{ clientId: string }>(
  async ({ request, params, supabase }) => new PublicApiService(supabase, request).trackedKeywords(ClientAccessGuard.parseClientId(params.clientId)),
);
