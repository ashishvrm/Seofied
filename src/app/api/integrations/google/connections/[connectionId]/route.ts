import { z } from 'zod';
import { GoogleConnectionService } from '@/server/google/GoogleConnectionService';
import { NotFoundError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';

/** Disconnects a Google account: revoked at Google, removed here (admins only, enforced by row level security). */
export const DELETE = new ApiRoute({ name: 'google.disconnect', auth: 'user', rateLimit: { limit: 10, windowMs: 60_000 } }).handle<{ connectionId: string }>(
  async ({ params, supabase, log }) => {
    const connectionId = z.uuid().safeParse(params.connectionId);
    if (!connectionId.success) throw new NotFoundError('That Google connection doesn’t exist.');
    await new GoogleConnectionService(supabase).disconnect(connectionId.data);
    log.info('Google disconnected', { connectionId: connectionId.data });
    return { disconnected: true };
  },
);
