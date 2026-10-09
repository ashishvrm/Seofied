import { topicNodesSchema, type TopicMap, type TopicNode } from '@/domain/topics/topicMap';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { SupabaseRepository } from './SupabaseRepository';

const RECENT_MAPS = 20;

/** Saved topic maps for a client, newest first. */
export class TopicMapRepository extends SupabaseRepository {
  async list(clientId: string): Promise<TopicMap[]> {
    const rows = await this.required(
      'List topic maps',
      this.supabase
        .from('topic_maps')
        .select('id, seed, nodes, updated_at')
        .eq('client_id', clientId)
        .order('updated_at', { ascending: false })
        .limit(RECENT_MAPS),
    );
    return rows.flatMap((row) => {
      const nodes = topicNodesSchema.safeParse(row.nodes);
      if (!nodes.success) {
        clientLogger.warn('Skipped a topic map that could not be read', { mapId: row.id });
        return [];
      }
      return [{ id: row.id, seed: row.seed, nodes: nodes.data, updatedAt: row.updated_at }];
    });
  }

  async create(clientId: string, seed: string, nodes: readonly TopicNode[]): Promise<string> {
    const row = await this.required(
      'Save topic map',
      this.supabase
        .from('topic_maps')
        .insert({ client_id: clientId, seed, nodes: [...nodes] })
        .select('id')
        .single(),
    );
    return row.id;
  }

  async saveNodes(mapId: string, nodes: readonly TopicNode[]): Promise<void> {
    await this.execute(
      'Update topic map',
      this.supabase
        .from('topic_maps')
        .update({ nodes: [...nodes] })
        .eq('id', mapId),
    );
  }

  async remove(mapId: string): Promise<void> {
    await this.execute('Delete topic map', this.supabase.from('topic_maps').delete().eq('id', mapId));
  }
}
