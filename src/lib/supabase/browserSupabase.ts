import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PublicConfig } from '@/lib/config/PublicConfig';
import type { Database } from './database.types';

export type BrowserSupabase = SupabaseClient<Database>;

/**
 * Kept on globalThis so hot reloads in development reuse it: two live clients compete for the
 * session lock and one can briefly send requests without the signed-in person's token.
 */
const globalForSupabase = globalThis as typeof globalThis & { seofiedBrowserSupabase?: BrowserSupabase };

/** The single Supabase client used in the browser, acting as the signed-in person. */
export function getBrowserSupabase(): BrowserSupabase {
  globalForSupabase.seofiedBrowserSupabase ??= createBrowserClient<Database>(PublicConfig.supabaseUrl, PublicConfig.supabasePublicKey);
  return globalForSupabase.seofiedBrowserSupabase;
}
