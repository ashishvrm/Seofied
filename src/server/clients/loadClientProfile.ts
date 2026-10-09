import 'server-only';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';

/** What AI prompts need to know about the business they write for. */
export type ClientProfile = { name: string; industry: string; markets: readonly string[] };

/** The client an AI request is for. Editors only, so AI credits go to people who can save the result. */
export async function loadClientProfileForEditor(supabase: ServerSupabase, clientId: string): Promise<ClientProfile> {
  await new ClientAccessGuard(supabase).requireEditor(clientId);
  const { data } = await supabase.from('clients').select('name, industry, markets').eq('id', clientId).maybeSingle();
  if (!data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
  return { name: data.name, industry: data.industry || 'local', markets: data.markets };
}
