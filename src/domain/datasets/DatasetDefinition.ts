import type { z } from 'zod';

export type DatasetScope = 'client' | 'workspace';

/**
 * An analytics snapshot stored as a JSON document (client_datasets / workspace_datasets).
 * The schema is the contract: the seed validates sample data against it, and the app validates
 * what it reads, so a malformed import surfaces as a clear error instead of a broken chart.
 */
export class DatasetDefinition<TSchema extends z.ZodType = z.ZodType> {
  constructor(
    readonly scope: DatasetScope,
    /** Namespaced key, e.g. "rankings.keywords". */
    readonly key: string,
    readonly schema: TSchema,
    /** Where the data comes from once integrations sync it, shown in empty states. */
    readonly source: string,
  ) {}

  parse(data: unknown): z.infer<TSchema> {
    return this.schema.parse(data);
  }
}

export type DatasetValue<TDefinition> = TDefinition extends DatasetDefinition<infer TSchema> ? z.infer<TSchema> : never;

export function clientDataset<TSchema extends z.ZodType>(key: string, schema: TSchema, source: string): DatasetDefinition<TSchema> {
  return new DatasetDefinition('client', key, schema, source);
}

export function workspaceDataset<TSchema extends z.ZodType>(key: string, schema: TSchema, source: string): DatasetDefinition<TSchema> {
  return new DatasetDefinition('workspace', key, schema, source);
}
