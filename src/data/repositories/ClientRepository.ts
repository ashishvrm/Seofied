import type { AttentionLevel, ClientSite, ClientSummary, NewClientProject } from '@/domain/clients/client';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const CLIENT_COLUMNS =
  'id, slug, name, industry, primary_domain, markets, status_note, attention_level, sites_count, visibility_score, visibility_change, page_one_keywords, health_score, ai_share';

type ClientRow = Pick<
  Tables<'clients'>,
  | 'id'
  | 'slug'
  | 'name'
  | 'industry'
  | 'primary_domain'
  | 'markets'
  | 'status_note'
  | 'attention_level'
  | 'sites_count'
  | 'visibility_score'
  | 'visibility_change'
  | 'page_one_keywords'
  | 'health_score'
  | 'ai_share'
>;

/** Client projects the signed-in person can see (row level security applies). */
export class ClientRepository extends SupabaseRepository {
  async listForWorkspace(workspaceId: string): Promise<ClientSummary[]> {
    const rows = await this.required('List clients', this.supabase.from('clients').select(CLIENT_COLUMNS).eq('workspace_id', workspaceId).order('position'));
    return rows.map(ClientRepository.toSummary);
  }

  async listSites(clientId: string): Promise<ClientSite[]> {
    const rows = await this.required(
      'List client sites',
      this.supabase.from('client_sites').select('id, domain, label').eq('client_id', clientId).order('position'),
    );
    return rows;
  }

  /**
   * Creates a client from onboarding with its extra sites, competitors and topics in one database
   * transaction (which also enforces the plan's client limit). Returns the new id.
   */
  /** Creates the client with its sites, competitors and topics; returns it for linking. */
  async create(workspaceId: string, project: NewClientProject): Promise<Pick<ClientSummary, 'id' | 'slug'>> {
    const clientId = await this.required(
      'Create client',
      this.supabase.rpc('create_client_project', {
        p_workspace_id: workspaceId,
        p_name: project.name,
        p_primary_domain: project.primaryDomain,
        p_industry: project.industry,
        p_markets: project.markets,
        p_sites: project.sites,
        p_competitors: project.competitors.map((domain) => ({ domain })),
        p_topics: project.topics.map((name) => ({ name })),
      }),
    );
    return this.required('Read new client', this.supabase.from('clients').select('id, slug').eq('id', clientId).single());
  }

  private static toSummary(row: ClientRow): ClientSummary {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      industry: row.industry,
      primaryDomain: row.primary_domain,
      markets: row.markets,
      statusNote: row.status_note,
      attentionLevel: Math.min(3, Math.max(0, row.attention_level)) as AttentionLevel,
      sitesCount: row.sites_count,
      visibilityScore: Number(row.visibility_score),
      visibilityChange: Number(row.visibility_change),
      pageOneKeywords: row.page_one_keywords,
      healthScore: row.health_score,
      aiShare: row.ai_share,
    };
  }
}
