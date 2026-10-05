import 'server-only';
import type { Json } from '@/lib/supabase/database.types';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

/**
 * Development only: upserts the seed's sample analytics datasets as the signed-in person (so row
 * level security still applies). Lets new screens get their sample data without hand-run SQL.
 */
export class SampleDatasetLoader {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly log: Logger,
  ) {}

  async loadClientDatasets(keyPrefix: string | undefined): Promise<{ loaded: string[] }> {
    // Imported lazily so the prototype sample data stays out of every other server bundle.
    const [{ SAMPLE_DATASETS }, { SeedContext }] = await Promise.all([
      import('../../../scripts/seed/datasets/sampleDatasets'),
      import('../../../scripts/seed/SeedContext'),
    ]);
    const context = new SeedContext();
    const samples = SAMPLE_DATASETS.filter(({ definition }) => definition.scope === 'client' && (!keyPrefix || definition.key.startsWith(keyPrefix)));

    const loaded: string[] = [];
    for (const { definition, value, clientIndex = context.sampleClientIndex } of samples) {
      const clientId = context.ids.clientId(clientIndex);
      await new ClientAccessGuard(this.supabase).requireEditor(clientId);
      const { error } = await this.supabase
        .from('client_datasets')
        .upsert(
          { client_id: clientId, key: definition.key, data: definition.parse(value) as Json, source: 'sample', refreshed_at: new Date().toISOString() },
          { onConflict: 'client_id,key' },
        );
      if (error) throw new UpstreamError(`Couldn’t load the "${definition.key}" sample dataset.`, error);
      loaded.push(definition.key);
    }
    this.log.info('Sample datasets loaded', { count: loaded.length, keyPrefix });
    return { loaded };
  }
}
