import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PublicConfig } from '@/lib/config/PublicConfig';

/**
 * A session-less Supabase client used only to email sign-in links to other people (invites).
 * It uses the implicit flow so the link works in the recipient's own browser: the session
 * arrives in the URL fragment and /auth/accept stores it. It never acts as anyone.
 */
export function createEmailLinkClient(): SupabaseClient {
  return createClient(PublicConfig.supabaseUrl, PublicConfig.supabasePublicKey, {
    auth: { flowType: 'implicit', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
