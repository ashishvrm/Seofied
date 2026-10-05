import type { DatasetDefinition, DatasetValue } from '@/domain/datasets/DatasetDefinition';
import { clientLogger } from '@/lib/logging/ClientLogger';
import { DataAccessError } from '../DataAccessError';
import { SupabaseRepository } from './SupabaseRepository';

/** A snapshot read from the database: the validated value plus when it was last refreshed. */
export type DatasetSnapshot<T> = { value: T; refreshedAt: string; source: string };

/** Reads analytics snapshots and validates them against their schema. */
export class DatasetRepository extends SupabaseRepository {
  /** Null when the snapshot hasn't been imported yet (the screen shows an empty state). */
  async load<TDefinition extends DatasetDefinition>(definition: TDefinition, ownerId: string): Promise<DatasetSnapshot<DatasetValue<TDefinition>> | null> {
    const row = await this.fetchRow(definition, ownerId);
    if (!row) return null;
    const parsed = definition.schema.safeParse(row.data);
    if (!parsed.success) {
      clientLogger.error(`Dataset "${definition.key}" failed validation`, parsed.error, { key: definition.key });
      throw new DataAccessError(`Read dataset ${definition.key}`, 'The stored data does not match the expected format.');
    }
    return { value: parsed.data as DatasetValue<TDefinition>, refreshedAt: row.refreshed_at, source: row.source };
  }

  /** One client dataset for many clients in a single query; clients without it are omitted. */
  async loadForClients<TDefinition extends DatasetDefinition>(definition: TDefinition, clientIds: string[]): Promise<Map<string, DatasetValue<TDefinition>>> {
    if (definition.scope !== 'client') throw new Error(`Dataset "${definition.key}" is not a client dataset.`);
    if (!clientIds.length) return new Map();
    const rows = await this.required(
      `Read dataset ${definition.key} for clients`,
      this.supabase.from('client_datasets').select('client_id, data').eq('key', definition.key).in('client_id', clientIds),
    );
    const values = new Map<string, DatasetValue<TDefinition>>();
    for (const row of rows) {
      const parsed = definition.schema.safeParse(row.data);
      if (parsed.success) values.set(row.client_id, parsed.data as DatasetValue<TDefinition>);
      else clientLogger.error(`Dataset "${definition.key}" failed validation`, parsed.error, { key: definition.key, clientId: row.client_id });
    }
    return values;
  }

  private fetchRow(definition: DatasetDefinition, ownerId: string) {
    const operation = `Read dataset ${definition.key}`;
    if (definition.scope === 'client') {
      return this.optional(
        operation,
        this.supabase.from('client_datasets').select('data, refreshed_at, source').eq('client_id', ownerId).eq('key', definition.key).maybeSingle(),
      );
    }
    return this.optional(
      operation,
      this.supabase.from('workspace_datasets').select('data, refreshed_at, source').eq('workspace_id', ownerId).eq('key', definition.key).maybeSingle(),
    );
  }
}
