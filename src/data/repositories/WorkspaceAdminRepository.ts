import type { AiJobRoute, AiProviderSettings } from '@/domain/ai/aiProviderSettings';
import type { AiJob, AiProviderKey } from '@/domain/ai/aiProviders';
import type { ApiKey } from '@/domain/workspace/apiKey';
import type { AuditEvent } from '@/domain/workspace/auditEvent';
import { SupabaseRepository } from './SupabaseRepository';

export type WorkspaceUsage = { clients: number; seats: number };

/** Workspace administration: name, usage, API keys, AI provider routing and the audit trail (admins write; row level security enforces it). */
export class WorkspaceAdminRepository extends SupabaseRepository {
  async rename(workspaceId: string, name: string): Promise<void> {
    await this.execute('Rename workspace', this.supabase.from('workspaces').update({ name: name.trim() }).eq('id', workspaceId));
  }

  /** Clients and seats (everyone not suspended, including pending invites) counted against the plan. */
  async usage(workspaceId: string): Promise<WorkspaceUsage> {
    const [clients, seats] = await Promise.all([
      this.countRows('Count clients', this.supabase.from('clients').select('id', { count: 'exact', head: true }).eq('workspace_id', workspaceId)),
      this.countRows(
        'Count seats',
        this.supabase.from('team_members').select('id', { count: 'exact', head: true }).eq('workspace_id', workspaceId).neq('status', 'suspended'),
      ),
    ]);
    return { clients, seats };
  }

  async listApiKeys(workspaceId: string): Promise<ApiKey[]> {
    const rows = await this.required(
      'List API keys',
      this.supabase
        .from('api_keys')
        .select('id, name, key_prefix, created_at, last_used_at, revoked_at')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false }),
    );
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      keyPrefix: row.key_prefix,
      createdAt: row.created_at,
      lastUsedAt: row.last_used_at,
      revokedAt: row.revoked_at,
    }));
  }

  async revokeApiKey(apiKeyId: string): Promise<void> {
    await this.execute('Revoke API key', this.supabase.from('api_keys').update({ revoked_at: new Date().toISOString() }).eq('id', apiKeyId));
  }

  async listAiProviderSettings(workspaceId: string): Promise<AiProviderSettings[]> {
    const rows = await this.required(
      'List AI provider settings',
      this.supabase.from('ai_provider_settings').select('provider, enabled, key_hint, model').eq('workspace_id', workspaceId),
    );
    return rows.map((row) => ({ provider: row.provider, enabled: row.enabled, keyHint: row.key_hint, model: row.model }));
  }

  async listAiRouting(workspaceId: string): Promise<AiJobRoute[]> {
    const rows = await this.required('List AI routing', this.supabase.from('ai_job_routing').select('job, provider').eq('workspace_id', workspaceId));
    return rows.map((row) => ({ job: row.job, provider: row.provider }));
  }

  async routeJob(workspaceId: string, job: AiJob, provider: AiProviderKey): Promise<void> {
    await this.execute(
      'Route AI job',
      this.supabase.from('ai_job_routing').upsert({ workspace_id: workspaceId, job, provider, updated_at: new Date().toISOString() }),
    );
  }

  /** Switching a provider on or off (keys and models are saved through the server, which encrypts them). */
  async setAiProviderEnabled(workspaceId: string, provider: AiProviderKey, enabled: boolean): Promise<void> {
    await this.execute(
      'Switch AI provider',
      this.supabase.from('ai_provider_settings').update({ enabled }).eq('workspace_id', workspaceId).eq('provider', provider),
    );
  }

  /** Newest first, a page at a time; `before` is the last loaded event's time. */
  async listAuditEvents(workspaceId: string, pageSize: number, before?: string): Promise<AuditEvent[]> {
    let query = this.supabase
      .from('audit_events')
      .select('id, actor_label, action, client_id, occurred_at')
      .eq('workspace_id', workspaceId)
      .order('occurred_at', { ascending: false })
      .limit(pageSize);
    if (before) query = query.lt('occurred_at', before);
    const rows = await this.required('List audit events', query);
    return rows.map((row) => ({ id: row.id, actorLabel: row.actor_label, action: row.action, clientId: row.client_id, occurredAt: row.occurred_at }));
  }
}
