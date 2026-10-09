import 'server-only';
import { z } from 'zod';
import type { AnalyticsSource } from '@/domain/datasets/analyticsDatasets';
import { ga4Dataset, searchConsoleDataset } from '@/domain/datasets/analyticsDatasets';
import type { SyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { logger, type Logger } from '@/server/logging';
import { ForbiddenError, NotFoundError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { buildGa4Dataset, buildSearchConsoleDataset, MonthWindow } from './AnalyticsDatasetBuilder';
import { GoogleAnalyticsClient, SearchConsoleClient } from './GoogleApiClients';
import { openGoogleToken } from './GoogleConnectionService';
import { GoogleAccessRevokedError, GoogleOAuthClient } from './GoogleOAuthClient';

/** What a sync needs: the linked property and the sealed token of the connection that can read it. */
export type SyncTarget = {
  clientId: string;
  product: SyncedGoogleProduct;
  workspaceId: string;
  connectionId: string;
  googleEmail: string;
  propertyId: string;
  sealedToken: string;
};

export type SyncedDataset = { key: string; source: string; data: AnalyticsSource };

const credentialsSchema = z.object({
  workspace_id: z.uuid(),
  connection_id: z.uuid(),
  google_email: z.string(),
  property_id: z.string(),
  encrypted_refresh_token: z.string(),
});

/** Pulls a client's GA4 or Search Console data into the datasets the screens read. */
export class GoogleSyncService {
  private readonly log: Logger = logger.child('google.sync');

  /** Fetches and builds the dataset for one target (no writes). */
  async fetch(target: SyncTarget, today = new Date()): Promise<SyncedDataset> {
    const accessToken = await new GoogleOAuthClient().accessToken(openGoogleToken(target.sealedToken, target.workspaceId, target.googleEmail));
    const window = new MonthWindow(today);
    const startedAt = Date.now();
    const data =
      target.product === 'ga4'
        ? await buildGa4Dataset(new GoogleAnalyticsClient(accessToken), target.propertyId, window)
        : await buildSearchConsoleDataset(new SearchConsoleClient(accessToken), target.propertyId, window);
    const definition = target.product === 'ga4' ? ga4Dataset : searchConsoleDataset;
    this.log.info('Google data fetched', { clientId: target.clientId, product: target.product, durationMs: Date.now() - startedAt });
    return { key: definition.key, source: definition.source, data: definition.schema.parse(data) };
  }

  /** "Sync now" by an editor: reads the target, fetches, then writes as that person (row level security applies). */
  async syncAsEditor(supabase: ServerSupabase, clientId: string, product: SyncedGoogleProduct): Promise<{ syncedAt: string }> {
    const { data, error } = await supabase.rpc('google_sync_credentials', { p_client_id: clientId, p_product: product });
    if (error)
      throw error.code === '42501'
        ? new ForbiddenError('You can view this client but not sync it.')
        : new UpstreamError('We couldn’t load the Google link.', error);
    const row = credentialsSchema.safeParse(data?.[0]);
    if (!row.success) throw new NotFoundError('Link a property for this client first.');
    const target: SyncTarget = {
      clientId,
      product,
      workspaceId: row.data.workspace_id,
      connectionId: row.data.connection_id,
      googleEmail: row.data.google_email,
      propertyId: row.data.property_id,
      sealedToken: row.data.encrypted_refresh_token,
    };
    const syncedAt = new Date().toISOString();
    try {
      const dataset = await this.fetch(target);
      const saved = await supabase
        .from('client_datasets')
        .upsert({ client_id: clientId, key: dataset.key, data: dataset.data, source: dataset.source, refreshed_at: syncedAt });
      if (saved.error) throw new UpstreamError('We couldn’t save the synced data.', saved.error);
      await supabase
        .from('client_google_properties')
        .update({ last_synced_at: syncedAt, last_sync_status: 'ok', last_sync_error: '' })
        .eq('client_id', clientId)
        .eq('product', product);
      return { syncedAt };
    } catch (thrown) {
      const message = thrown instanceof GoogleAccessRevokedError || thrown instanceof UpstreamError ? thrown.message : 'The sync failed.';
      await supabase
        .from('client_google_properties')
        .update({ last_synced_at: syncedAt, last_sync_status: 'error', last_sync_error: message.slice(0, 500) })
        .eq('client_id', clientId)
        .eq('product', product);
      if (thrown instanceof GoogleAccessRevokedError) throw new UpstreamError(thrown.message);
      throw thrown;
    }
  }
}
