import 'server-only';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { PublicConfig } from '@/lib/config/PublicConfig';
import type { Database } from '@/lib/supabase/database.types';

export type ServerSupabase = SupabaseClient<Database>;

/**
 * A Supabase client acting as the signed-in person (their cookies, their row level security).
 * Never uses a service key: the server can do nothing the person couldn't do themselves.
 */
export async function createServerSupabase(): Promise<ServerSupabase> {
  const cookieStore = await cookies();
  return createServerClient<Database>(PublicConfig.supabaseUrl, PublicConfig.supabasePublicKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only; the proxy refreshes the session.
        }
      },
    },
  });
}
