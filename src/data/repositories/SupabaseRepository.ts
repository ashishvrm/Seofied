import type { PostgrestError } from '@supabase/supabase-js';
import { clientLogger } from '@/lib/logging/ClientLogger';
import type { BrowserSupabase } from '@/lib/supabase/browserSupabase';
import { DataAccessError } from '../DataAccessError';

type QueryResponse = { data: unknown; error: PostgrestError | null };
type ResponseData<TResponse extends QueryResponse> = NonNullable<TResponse['data']>;

/**
 * Base class for repositories: holds the signed-in person's Supabase client and turns
 * Supabase's `{ data, error }` results into values or logged, typed errors.
 */
export abstract class SupabaseRepository {
  constructor(protected readonly supabase: BrowserSupabase) {}

  /** Returns the data, or throws a DataAccessError when the query failed or found nothing. */
  protected async required<TResponse extends QueryResponse>(operation: string, query: PromiseLike<TResponse>): Promise<ResponseData<TResponse>> {
    const data = await this.optional(operation, query);
    if (data === null) throw new DataAccessError(operation, 'No matching row was found.');
    return data;
  }

  /** Returns the data (or null when there is none), throwing only on errors. */
  protected async optional<TResponse extends QueryResponse>(operation: string, query: PromiseLike<TResponse>): Promise<ResponseData<TResponse> | null> {
    const { data, error } = await query;
    if (error) throw this.failure(operation, error);
    return (data ?? null) as ResponseData<TResponse> | null;
  }

  /** For `select(..., { count: 'exact', head: true })` queries: returns the row count. */
  protected async countRows(operation: string, query: PromiseLike<{ count: number | null; error: PostgrestError | null }>): Promise<number> {
    const { count, error } = await query;
    if (error) throw this.failure(operation, error);
    return count ?? 0;
  }

  /** For `select(..., { count: 'exact' })` queries over a range: the rows and the total matching. */
  protected async rowsWithTotal<TRow>(
    operation: string,
    query: PromiseLike<{ data: TRow[] | null; count: number | null; error: PostgrestError | null }>,
  ): Promise<{ rows: TRow[]; total: number }> {
    const { data, count, error } = await query;
    if (error) throw this.failure(operation, error);
    return { rows: data ?? [], total: count ?? 0 };
  }

  /** For writes whose result is not needed. */
  protected async execute(operation: string, query: PromiseLike<{ error: PostgrestError | null }>): Promise<void> {
    const { error } = await query;
    if (error) throw this.failure(operation, error);
  }

  /** Storage calls report errors in their own shape; log and wrap them like database errors. */
  protected storageFailure(operation: string, error: { message: string; statusCode?: string }): DataAccessError {
    const failure = new DataAccessError(operation, error.message, error.statusCode);
    clientLogger.error(failure.message, failure, { operation });
    return failure;
  }

  private failure(operation: string, error: PostgrestError): DataAccessError {
    const failure = new DataAccessError(operation, error.message, error.code);
    clientLogger.error(failure.message, failure, { operation, code: error.code, details: error.details, hint: error.hint });
    return failure;
  }
}
