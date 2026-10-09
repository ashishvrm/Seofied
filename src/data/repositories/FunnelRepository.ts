import { funnelStagesSchema, searchIntentAnalysisSchema, type Funnel, type NewFunnel } from '@/domain/funnels/funnel';
import type { Tables } from '@/lib/supabase/database.types';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { SupabaseRepository } from './SupabaseRepository';

const FUNNEL_COLUMNS = 'id, name, description, kind, stages, search_intent, created_by_suggestion, updated_at';

type FunnelRow = Pick<Tables<'client_funnels'>, 'id' | 'name' | 'description' | 'kind' | 'stages' | 'search_intent' | 'created_by_suggestion' | 'updated_at'>;

/** A client's saved funnels (metric funnels and search-intent analyses). */
export class FunnelRepository extends SupabaseRepository {
  async list(clientId: string): Promise<Funnel[]> {
    const rows = await this.required(
      'List funnels',
      this.supabase.from('client_funnels').select(FUNNEL_COLUMNS).eq('client_id', clientId).order('position').order('created_at'),
    );
    return rows.flatMap((row) => FunnelRepository.toFunnel(row) ?? []);
  }

  async create(clientId: string, funnel: NewFunnel, position: number): Promise<void> {
    await this.execute(
      'Create funnel',
      this.supabase.from('client_funnels').insert({
        client_id: clientId,
        name: funnel.name,
        description: funnel.description,
        kind: funnel.kind,
        stages: funnel.stages,
        search_intent: funnel.searchIntent,
        created_by_suggestion: funnel.createdBySuggestion,
        position,
      }),
    );
  }

  async update(funnelId: string, changes: Pick<Funnel, 'name' | 'description' | 'stages' | 'searchIntent'>): Promise<void> {
    await this.execute(
      'Update funnel',
      this.supabase
        .from('client_funnels')
        .update({ name: changes.name, description: changes.description, stages: changes.stages, search_intent: changes.searchIntent })
        .eq('id', funnelId),
    );
  }

  async remove(funnelId: string): Promise<void> {
    await this.execute('Delete funnel', this.supabase.from('client_funnels').delete().eq('id', funnelId));
  }

  /** Rows that no longer match the current shape are skipped (and logged) rather than breaking the screen. */
  private static toFunnel(row: FunnelRow): Funnel | null {
    const kind = row.kind === 'search_intent' ? 'search_intent' : 'metrics';
    const stages = funnelStagesSchema.safeParse(row.stages);
    const searchIntent = row.search_intent === null ? null : searchIntentAnalysisSchema.safeParse(row.search_intent);
    if ((kind === 'metrics' && !stages.success) || (searchIntent && !searchIntent.success)) {
      clientLogger.warn('Skipped a funnel that could not be read', { funnelId: row.id });
      return null;
    }
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      kind,
      stages: stages.success ? stages.data : [],
      searchIntent: searchIntent?.success ? searchIntent.data : null,
      createdBySuggestion: row.created_by_suggestion,
      updatedAt: row.updated_at,
    };
  }
}
