import { ApiRoute } from '@/server/http/ApiRoute';
import { PublicApiService } from '@/server/publicApi/PublicApiService';

/** Public API: the workspace's clients with their headline scores. */
export const GET = new ApiRoute({ name: 'v1.clients', auth: 'none', rateLimit: { limit: 120, windowMs: 60_000 } }).handle(async ({ request, supabase }) =>
  new PublicApiService(supabase, request).clients(),
);
