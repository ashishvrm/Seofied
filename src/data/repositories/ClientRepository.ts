import type { AttentionLevel, ClientSite, ClientSummary, NewClientProject } from '@/domain/clients/client';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const CLIENT_COLUMNS =
  'id, name, industry, primary_domain, markets, status_note, attention_level, sites_count, visibility_score, visibility_change, page_one_keywords, health_score, ai_share';

type ClientRow = Pick<
  Tables<'clients'>,
  | 'id'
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

  /** Creates a client from onboarding with its sites, competitors and topics. Returns the new id. */
  async create(workspaceId: string, project: NewClientProject, position: number): Promise<string> {
    const created = await this.required(
      'Create client',
      this.supabase
        .from('clients')
        .insert({
          workspace_id: workspaceId,
          name: project.name,
          primary_domain: project.primaryDomain,
          markets: project.markets,
          sites_count: Math.max(1, project.sites.length),
          status_note: 'Setting up — first data arriving.',
          position,
        })
        .select('id')
        .single(),
    );
    const clientId = created.id;
    await Promise.all([
      project.sites.length &&
        this.execute(
          'Add client sites',
          this.supabase.from('client_sites').insert(project.sites.map((site, index) => ({ client_id: clientId, ...site, position: index }))),
        ),
      project.competitors.length &&
        this.execute(
          'Add client competitors',
          this.supabase.from('client_competitors').insert(
            project.competitors.map((competitor, index) => ({
              client_id: clientId,
              domain: competitor.domain,
              keyword_overlap_percent: competitor.keywordOverlapPercent,
              position: index,
            })),
          ),
        ),
      project.topics.length &&
        this.execute(
          'Add client topics',
          this.supabase
            .from('client_topics')
            .insert(project.topics.map((topic, index) => ({ client_id: clientId, name: topic.name, keyword_count: topic.keywordCount, position: index }))),
        ),
    ]);
    return clientId;
  }

  private static toSummary(row: ClientRow): ClientSummary {
    return {
      id: row.id,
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
