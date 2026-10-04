import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PublicConfig } from '@/lib/config/PublicConfig';
import type { Database } from './database.types';

export type BrowserSupabase = SupabaseClient<Database>;

let browserClient: BrowserSupabase | null = null;

/** The single Supabase client used in the browser, acting as the signed-in person. */
export function getBrowserSupabase(): BrowserSupabase {
  browserClient ??= createBrowserClient<Database>(PublicConfig.supabaseUrl, PublicConfig.supabasePublicKey);
  return browserClient;
}
