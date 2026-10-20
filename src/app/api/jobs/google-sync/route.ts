import { z } from 'zod';
import { isSyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { GoogleAccessRevokedError } from '@/server/google/GoogleOAuthClient';
import { GoogleSyncService } from '@/server/google/GoogleSyncService';
import { UnauthorizedError, UpstreamError } from '@/server/http/ApiError';
import { ApiRoute } from '@/server/http/ApiRoute';
import { verifiedCronSecret } from '@/server/jobs/cronSecret';
import { createJobSupabase } from '@/server/supabase/createJobSupabase';

export const maxDuration = 800;

const targetSchema = z.object({
  client_id: z.uuid(),
  product: z.string(),
  workspace_id: z.uuid(),
  connection_id: z.uuid(),
  google_email: z.string(),
  property_id: z.string(),
  encrypted_refresh_token: z.string(),
  tracked_keywords: z.array(z.string()).default([]),
});

/** Daily (Vercel Cron, `Authorization: Bearer $CRON_SECRET`): refreshes every linked GA4 property and Search Console site that's due. */
export const GET = new ApiRoute({ name: 'jobs.googleSync', auth: 'none', rateLimit: { limit: 10, windowMs: 60_000 } }).handle(async ({ request, log }) => {
  const cronSecret = verifiedCronSecret(request.headers.get('authorization'));
  if (!cronSecret) throw new UnauthorizedError('Missing or wrong job secret.');
  const supabase = createJobSupabase();
  const { data, error } = await supabase.rpc('job_google_sync_targets', { p_job_secret: cronSecret, p_limit: 20 });
  if (error) throw new UpstreamError('We couldn’t load the sync targets.', error);

  const sync = new GoogleSyncService();
  const failedConnections = new Set<string>();
  let synced = 0;
  for (const raw of data ?? []) {
    const target = targetSchema.safeParse(raw);
    if (!target.success || failedConnections.has(target.data.connection_id)) continue;
    const row = target.data;
    const product = row.product;
    if (!isSyncedGoogleProduct(product)) continue;
    try {
      const datasets = await sync.fetch({
        clientId: row.client_id,
        product,
        workspaceId: row.workspace_id,
        connectionId: row.connection_id,
        googleEmail: row.google_email,
        propertyId: row.property_id,
        sealedToken: row.encrypted_refresh_token,
        trackedKeywords: row.tracked_keywords,
      });
      await supabase.rpc('job_save_google_sync', {
        p_job_secret: cronSecret,
        p_client_id: row.client_id,
        p_product: row.product,
        p_datasets: datasets,
        p_error: '',
      });
      synced += 1;
    } catch (thrown) {
      const message = thrown instanceof Error ? thrown.message : 'The sync failed.';
      log.warn('Scheduled Google sync failed', { clientId: row.client_id, product: row.product, reason: message });
      await supabase.rpc('job_save_google_sync', {
        p_job_secret: cronSecret,
        p_client_id: row.client_id,
        p_product: row.product,
        p_datasets: [],
        p_error: message,
      });
      if (thrown instanceof GoogleAccessRevokedError) {
        failedConnections.add(row.connection_id);
        await supabase.rpc('job_mark_google_connection_failed', { p_job_secret: cronSecret, p_connection_id: row.connection_id, p_error: message });
      }
    }
  }
  return { synced, failed: (data?.length ?? 0) - synced };
});
