import { z } from 'zod';
import { SYNCED_GOOGLE_PRODUCTS } from '@/domain/integrations/googleProducts';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { GoogleSyncService } from '@/server/google/GoogleSyncService';
import { ApiRoute } from '@/server/http/ApiRoute';

export const maxDuration = 120;

/** "Sync now": pulls the linked property's data into the client's analytics datasets. */
export const POST = new ApiRoute({
  name: 'google.sync',
  auth: 'user',
  body: z.object({ product: z.enum(SYNCED_GOOGLE_PRODUCTS) }),
  rateLimit: { limit: 10, windowMs: 60_000 },
}).handle<{ clientId: string }>(async ({ params, body, supabase, log }) => {
  const clientId = ClientAccessGuard.parseClientId(params.clientId);
  const result = await new GoogleSyncService().syncAsEditor(supabase, clientId, body.product);
  log.info('Google data synced', { clientId, product: body.product });
  return result;
});
