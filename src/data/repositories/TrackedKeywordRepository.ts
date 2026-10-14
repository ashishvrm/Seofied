import type { NewTrackedKeyword, TrackedKeyword } from '@/domain/rankings/trackedKeyword';
import type { Tables } from '@/lib/supabase/database.types';
import { SupabaseRepository } from './SupabaseRepository';

const KEYWORD_COLUMNS = 'id, keyword, tags, location, device, frequency, created_at';

type KeywordRow = Pick<Tables<'tracked_keywords'>, 'id' | 'keyword' | 'tags' | 'location' | 'device' | 'frequency' | 'created_at'>;

/** Keywords the rank tracker checks for a client. */
export class TrackedKeywordRepository extends SupabaseRepository {
  async listForClient(clientId: string): Promise<TrackedKeyword[]> {
    const rows = await this.required(
      'List tracked keywords',
      this.supabase.from('tracked_keywords').select(KEYWORD_COLUMNS).eq('client_id', clientId).order('created_at', { ascending: false }),
    );
    return rows.map(TrackedKeywordRepository.toTrackedKeyword);
  }

  /** Adds keywords, skipping ones already tracked for the same location and device. Returns those added. */
  async addMany(clientId: string, keywords: readonly NewTrackedKeyword[]): Promise<TrackedKeyword[]> {
    if (!keywords.length) return [];
    const rows = await this.required(
      'Track keywords',
      this.supabase
        .from('tracked_keywords')
        .upsert(
          keywords.map((keyword) => ({ client_id: clientId, ...keyword })),
          { onConflict: 'client_id,keyword,location,device', ignoreDuplicates: true },
        )
        .select(KEYWORD_COLUMNS),
    );
    return rows.map(TrackedKeywordRepository.toTrackedKeyword);
  }

  async updateTags(keywordId: string, tags: readonly string[]): Promise<void> {
    await this.execute(
      'Update keyword tags',
      this.supabase
        .from('tracked_keywords')
        .update({ tags: [...tags] })
        .eq('id', keywordId),
    );
  }

  async remove(keywordId: string): Promise<void> {
    await this.execute('Stop tracking keyword', this.supabase.from('tracked_keywords').delete().eq('id', keywordId));
  }

  private static toTrackedKeyword(row: KeywordRow): TrackedKeyword {
    return {
      id: row.id,
      keyword: row.keyword,
      tags: row.tags,
      location: row.location,
      device: row.device,
      frequency: row.frequency,
      createdAt: row.created_at,
    };
  }
}
