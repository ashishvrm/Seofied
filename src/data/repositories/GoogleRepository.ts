import type { ClientGoogleProperty, GoogleConnection, SyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { isSyncedGoogleProduct } from '@/domain/integrations/googleProducts';
import { SupabaseRepository } from './SupabaseRepository';

/** The workspace's Google sign-ins (never their tokens) and which property each client syncs from. */
export class GoogleRepository extends SupabaseRepository {
  async connections(workspaceId: string): Promise<GoogleConnection[]> {
    const rows = await this.required(
      'List Google connections',
      this.supabase
        .from('google_connections')
        .select('id, google_email, scopes, status, last_error, created_at')
        .eq('workspace_id', workspaceId)
        .order('created_at'),
    );
    return rows.map((row) => ({
      id: row.id,
      email: row.google_email,
      scopes: row.scopes,
      status: row.status === 'error' ? 'error' : 'active',
      lastError: row.last_error,
      connectedAt: row.created_at,
    }));
  }

  async clientProperties(clientId: string): Promise<ClientGoogleProperty[]> {
    const rows = await this.required(
      'List linked Google properties',
      this.supabase
        .from('client_google_properties')
        .select('product, connection_id, property_id, property_name, last_synced_at, last_sync_status, last_sync_error')
        .eq('client_id', clientId),
    );
    return rows.flatMap((row) =>
      isSyncedGoogleProduct(row.product)
        ? [
            {
              product: row.product,
              connectionId: row.connection_id,
              propertyId: row.property_id,
              propertyName: row.property_name,
              lastSyncedAt: row.last_synced_at,
              lastSyncStatus: row.last_sync_status === 'ok' || row.last_sync_status === 'error' ? row.last_sync_status : 'never',
              lastSyncError: row.last_sync_error,
            },
          ]
        : [],
    );
  }

  /** Links (or re-links) a client to a property; the next sync uses it. */
  async linkProperty(clientId: string, link: { product: SyncedGoogleProduct; connectionId: string; propertyId: string; propertyName: string }): Promise<void> {
    await this.execute(
      'Unlink previous Google property',
      this.supabase.from('client_google_properties').delete().eq('client_id', clientId).eq('product', link.product),
    );
    await this.execute(
      'Link Google property',
      this.supabase.from('client_google_properties').insert({
        client_id: clientId,
        product: link.product,
        connection_id: link.connectionId,
        property_id: link.propertyId,
        property_name: link.propertyName,
      }),
    );
  }

  async unlinkProperty(clientId: string, product: SyncedGoogleProduct): Promise<void> {
    await this.execute('Unlink Google property', this.supabase.from('client_google_properties').delete().eq('client_id', clientId).eq('product', product));
  }
}
