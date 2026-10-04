/**
 * Configuration that is safe to ship to the browser. Next.js inlines `NEXT_PUBLIC_*` values at
 * build time only when they are referenced literally, so each one is read by name here.
 */
export class PublicConfig {
  static get supabaseUrl(): string {
    return PublicConfig.require('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL);
  }

  /** The publishable key is preferred; the legacy anon key is accepted as a fallback. */
  static get supabasePublicKey(): string {
    return PublicConfig.require(
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );
  }

  /** Demo mode runs on bundled sample data with no accounts and no saving. */
  static get isDemoMode(): boolean {
    return process.env.NEXT_PUBLIC_DEMO_MODE === '1';
  }

  static get isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  private static require(name: string, value: string | undefined): string {
    if (!value) throw new Error(`Missing required environment variable ${name}. Add it to .env.local.`);
    return value;
  }
}
