import 'server-only';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { NotFoundError, UpstreamError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { WritingClient } from './ArticleResearchService';

/** Loads what the AI needs to know about a client, for people who may edit it (AI credits aren't spent for viewers). */
export class WritingClientStore {
  constructor(private readonly supabase: ServerSupabase) {}

  async loadForEditing(clientId: string): Promise<WritingClient> {
    await new ClientAccessGuard(this.supabase).requireEditor(clientId);
    const { data, error } = await this.supabase.from('clients').select('name, industry, primary_domain').eq('id', clientId).maybeSingle();
    if (error) throw new UpstreamError('We couldn’t load that client.', error);
    if (!data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
    return { name: data.name, industry: data.industry, primaryDomain: data.primary_domain ?? '' };
  }
}
