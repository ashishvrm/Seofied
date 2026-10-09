import 'server-only';
import { ClientAccessGuard } from '@/server/clients/ClientAccessGuard';
import { NotFoundError } from '@/server/http/ApiError';
import type { ServerSupabase } from '@/server/supabase/createServerSupabase';
import type { AdvisedClient } from './FunnelAdvisor';

/** The client an AI funnel request is for; editors only, so AI credits go to people who can save the result. */
export async function loadAdvisedClient(supabase: ServerSupabase, clientId: string): Promise<AdvisedClient> {
  await new ClientAccessGuard(supabase).requireEditor(clientId);
  const { data } = await supabase.from('clients').select('name, industry').eq('id', clientId).maybeSingle();
  if (!data) throw new NotFoundError('That client doesn’t exist or isn’t shared with you.');
  return { name: data.name, industry: data.industry || 'local' };
}
