import { z } from 'zod';
import { SYNCED_GOOGLE_PRODUCTS } from '@/domain/integrations/googleProducts';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { GoogleConnectionService } from '@/server/google/GoogleConnectionService';
import { BadRequestError, NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';

/** GA4 properties or Search Console sites the workspace's Google accounts can see, to link to this client. */
export const GET = new ApiRoute({ name: 'google.properties', auth: 'user', rateLimit: { limit: 20, windowMs: 60_000 } }).handle<{ clientId: string }>(
  async ({ request, params, supabase }) => {
    const clientId = ClientAccessGuard.parseClientId(params.clientId);
    const product = z.enum(SYNCED_GOOGLE_PRODUCTS).safeParse(request.nextUrl.searchParams.get('product'));
    if (!product.success) throw new BadRequestError('Choose GA4 or Search Console.');
    await new ClientAccessGuard(supabase).requireEditor(clientId);
    const { data: client } = await supabase.from('clients').select('workspace_id').eq('id', clientId).maybeSingle();
    if (!client) throw new NotFoundError('That client doesn’t exist.');
    return { options: await new GoogleConnectionService(supabase).propertyOptions(client.workspace_id, product.data) };
  },
);
