import type { IntegrationConnection } from '@/domain/integrations/integrationCatalog';
import { SupabaseRepository } from './SupabaseRepository';

const INTEGRATION_COLUMNS = 'provider_key, connected, status_detail, connected_at';

type IntegrationRow = { provider_key: string; connected: boolean; status_detail: string; connected_at: string | null };

/** The workspace's connections to outside tools (Search Console, Google Ads, Slack…). Admins write. */
export class IntegrationRepository extends SupabaseRepository {
  async list(workspaceId: string): Promise<IntegrationConnection[]> {
    const rows = await this.required('List integrations', this.supabase.from('integrations').select(INTEGRATION_COLUMNS).eq('workspace_id', workspaceId));
    return rows.map(toConnection);
  }

  async connect(workspaceId: string, providerKey: string, statusDetail: string): Promise<IntegrationConnection> {
    const row = await this.required(
      'Connect integration',
      this.supabase
        .from('integrations')
        .upsert({ workspace_id: workspaceId, provider_key: providerKey, connected: true, status_detail: statusDetail, connected_at: new Date().toISOString() })
        .select(INTEGRATION_COLUMNS)
        .single(),
    );
    return toConnection(row);
  }

  async disconnect(workspaceId: string, providerKey: string): Promise<IntegrationConnection> {
    const row = await this.required(
      'Disconnect integration',
      this.supabase
        .from('integrations')
        .upsert({ workspace_id: workspaceId, provider_key: providerKey, connected: false, status_detail: '', connected_at: null })
        .select(INTEGRATION_COLUMNS)
        .single(),
    );
    return toConnection(row);
  }
}

function toConnection(row: IntegrationRow): IntegrationConnection {
  return { providerKey: row.provider_key, isConnected: row.connected, statusDetail: row.status_detail, connectedAt: row.connected_at };
}
