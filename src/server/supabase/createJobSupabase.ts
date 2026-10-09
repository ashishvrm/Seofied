import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { PublicConfig } from '@/lib/config/PublicConfig';
import type { Database } from '@/lib/supabase/database.types';
import type { ServerSupabase } from './createServerSupabase';

/**
 * A session-less client for background jobs. It can only call functions that check a credential
 * the job holds (an audit's worker token, the cron secret); it never acts as a person and has no
 * service key.
 */
export function createJobSupabase(): ServerSupabase {
  return createClient<Database>(PublicConfig.supabaseUrl, PublicConfig.supabasePublicKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
