import type { DatasetDefinition } from '../../../src/domain/datasets/DatasetDefinition';
import type { SeedContext, SeedModule } from '../SeedContext';
import { SqlJson, SqlExpression } from '../sql/SqlStatementBuilder';
import { SAMPLE_DATASETS } from './sampleDatasets';

/**
 * One analytics snapshot and the prototype sample value converted into its shape. Client datasets
 * belong to the fully populated sample client unless `clientIndex` names another one.
 */
export type DatasetSample = { definition: DatasetDefinition; value: unknown; clientIndex?: number };

/**
 * Upserts every sample dataset after validating it against the app's schema. Re-runnable on its
 * own (`on conflict do update`), so datasets can be refreshed without re-seeding everything.
 */
export class AnalyticsDatasetSeed implements SeedModule {
  readonly name = 'analytics datasets';

  statements(context: SeedContext): string[] {
    return SAMPLE_DATASETS.map(({ definition, value, clientIndex = context.sampleClientIndex }) => {
      const validated = this.validate(definition, value);
      const owner = definition.scope === 'client' ? { client_id: context.ids.clientId(clientIndex) } : { workspace_id: context.ids.workspaceId };
      const ownerColumn = definition.scope === 'client' ? 'client_id' : 'workspace_id';
      return context.sql.insert(
        definition.scope === 'client' ? 'client_datasets' : 'workspace_datasets',
        [{ ...owner, key: definition.key, data: new SqlJson(validated), source: 'sample', refreshed_at: new SqlExpression('now()') }],
        { onConflict: `(${ownerColumn}, key) do update set data = excluded.data, refreshed_at = excluded.refreshed_at` },
      );
    });
  }

  private validate(definition: DatasetDefinition, value: unknown): unknown {
    const result = definition.schema.safeParse(value);
    if (!result.success) throw new Error(`Sample dataset "${definition.key}" does not match its schema:\n${result.error.message}`);
    return result.data;
  }
}
