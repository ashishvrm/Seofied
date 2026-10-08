import 'server-only';
import type { NextRequest } from 'next/server';
import { NotFoundError, UnauthorizedError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import { hashApiKey } from '@/server/workspace/ApiKeyService';

const KEY_PATTERN = /^sf_(live|test)_[A-Za-z0-9_-]{43}$/;

type ApiClient = { id: string; name: string } & Record<string, unknown>;

/**
 * The read-only public API (/api/v1). Callers present a workspace API key as a bearer token; the
 * key is hashed here and checked by the database, which also notes when it was last used.
 */
export class PublicApiService {
  private readonly keyHash: string;

  constructor(
    private readonly supabase: ServerSupabase,
    request: NextRequest,
  ) {
    const key = request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
    if (!key || !KEY_PATTERN.test(key)) throw new UnauthorizedError('Send a Seofied API key as “Authorization: Bearer sf_live_…”.');
    this.keyHash = hashApiKey(key);
  }

  async clients(): Promise<ApiClient[]> {
    const { data, error } = await this.supabase.rpc('api_clients', { p_key_hash: this.keyHash });
    if (error) throw new UpstreamError('We couldn’t load the clients.', error);
    if (data === null) throw new UnauthorizedError('That API key is invalid or has been revoked.');
    return data as ApiClient[];
  }

  async trackedKeywords(clientId: string): Promise<unknown[]> {
    const clients = await this.clients();
    if (!clients.some((client) => client.id === clientId)) throw new NotFoundError('No client with that id in this workspace.');
    const { data, error } = await this.supabase.rpc('api_client_keywords', { p_key_hash: this.keyHash, p_client_id: clientId });
    if (error || data === null) throw new UpstreamError('We couldn’t load the keywords.', error);
    return data as unknown[];
  }
}
