import 'server-only';
import { z } from 'zod';
import { ForbiddenError, NotFoundError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

/**
 * Checks what the signed-in person may do with a client before an API route does costly work
 * (like AI generation) that row level security wouldn't otherwise stop.
 */
export class ClientAccessGuard {
  constructor(private readonly supabase: ServerSupabase) {}

  /** Validates a [clientId] route segment. */
  static parseClientId(value: string): string {
    const parsed = z.uuid().safeParse(value);
    if (!parsed.success) throw new NotFoundError('That client doesn’t exist.');
    return parsed.data;
  }

  async requireEditor(clientId: string): Promise<void> {
    const { data: canEdit, error } = await this.supabase.rpc('can_edit_client', { p_client_id: clientId });
    if (error) throw new UpstreamError('We couldn’t check your access to this client.', error);
    if (!canEdit) throw new ForbiddenError('You can view this client but not change it.');
  }
}
