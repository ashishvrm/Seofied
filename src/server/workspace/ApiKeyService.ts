import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { UpstreamError } from '@/server/http/ApiError';
import type { Logger } from '@/server/logging';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

const SECRET_BYTES = 32;
const HINT_LENGTH = 4;

export type ApiKeyEnvironment = 'live' | 'test';

/** "sf_live_" + 256 random bits. Only the SHA-256 hash is stored; the key is shown once. */
export function hashApiKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

export class ApiKeyService {
  constructor(
    private readonly supabase: ServerSupabase,
    private readonly log: Logger,
  ) {}

  async create(workspaceId: string, name: string, environment: ApiKeyEnvironment, createdBy: string): Promise<{ id: string; key: string }> {
    const prefix = `sf_${environment}_`;
    const key = prefix + randomBytes(SECRET_BYTES).toString('base64url');
    const { data, error } = await this.supabase
      .from('api_keys')
      .insert({
        workspace_id: workspaceId,
        name: name.trim(),
        key_prefix: `${prefix}…${key.slice(-HINT_LENGTH)}`,
        key_hash: hashApiKey(key),
        created_by: createdBy,
      })
      .select('id')
      .single();
    if (error || !data) throw new UpstreamError('We couldn’t create the API key.', error);
    this.log.info('API key created', { apiKeyId: data.id, environment });
    return { id: data.id, key };
  }
}
