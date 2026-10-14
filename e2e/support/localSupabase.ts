import { execSync } from 'node:child_process';

export const E2E_PORT = 3100;
export const SIGNED_IN_STATE = 'e2e/.auth/admin.json';

export type LocalSupabase = { url: string; publishableKey: string; anonKey: string; secretKey: string };

let cached: LocalSupabase | null = null;

/**
 * Connection details of the local Supabase stack. Read from `supabase status` (the CLI's
 * well-known local development keys), or from E2E_SUPABASE_* variables in CI. Never the hosted project.
 */
export function localSupabase(): LocalSupabase {
  if (cached) return cached;
  const fromEnv = process.env.E2E_SUPABASE_URL;
  const status = fromEnv ? {} : readStatus();
  cached = {
    url: fromEnv ?? status.API_URL ?? 'http://127.0.0.1:54321',
    publishableKey: process.env.E2E_SUPABASE_PUBLISHABLE_KEY ?? status.PUBLISHABLE_KEY ?? '',
    anonKey: process.env.E2E_SUPABASE_ANON_KEY ?? status.ANON_KEY ?? '',
    secretKey: process.env.E2E_SUPABASE_SECRET_KEY ?? status.SECRET_KEY ?? status.SERVICE_ROLE_KEY ?? '',
  };
  if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(cached.url)) throw new Error(`Browser tests only run against a local Supabase, not ${cached.url}.`);
  return cached;
}

function readStatus(): Record<string, string> {
  try {
    const output = execSync('npx -y supabase@2.48.3 status -o env', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return Object.fromEntries(
      output
        .split('\n')
        .map((line) => line.match(/^([A-Z_]+)="?([^"]*)"?$/))
        .filter((match): match is RegExpMatchArray => match !== null)
        .map((match) => [match[1], match[2]]),
    );
  } catch {
    throw new Error('The local Supabase stack is not running. Start it with `npm run db:start`.');
  }
}
