import type { WatchedCompetitor } from '@/domain/competitors/watchedCompetitor';
import { SupabaseRepository } from './SupabaseRepository';

const COMPETITOR_COLUMNS = 'id, domain, keyword_overlap_percent';

/** The competitor domains watched for a client. */
export class CompetitorRepository extends SupabaseRepository {
  async listWatched(clientId: string): Promise<WatchedCompetitor[]> {
    const rows = await this.required(
      'List competitors',
      this.supabase.from('client_competitors').select(COMPETITOR_COLUMNS).eq('client_id', clientId).order('position'),
    );
    return rows.map((row) => ({ id: row.id, domain: row.domain, keywordOverlapPercent: row.keyword_overlap_percent }));
  }

  async watch(clientId: string, domain: string, position: number): Promise<WatchedCompetitor> {
    const row = await this.required(
      'Watch competitor',
      this.supabase.from('client_competitors').insert({ client_id: clientId, domain, position }).select(COMPETITOR_COLUMNS).single(),
    );
    return { id: row.id, domain: row.domain, keywordOverlapPercent: row.keyword_overlap_percent };
  }

  async stopWatching(competitorId: string): Promise<void> {
    await this.execute('Stop watching competitor', this.supabase.from('client_competitors').delete().eq('id', competitorId));
  }
}
