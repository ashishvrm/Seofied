import { PublicConfig } from '@/lib/config/PublicConfig';

export const NONCE_HEADER = 'x-nonce';

/**
 * Builds the Content-Security-Policy for app pages. Scripts must carry the per-request nonce
 * (Next.js applies it to its own scripts); everything else is restricted to this origin plus
 * the Supabase project (API, realtime and public storage images such as social post images) and the
 * map tile server.
 */
export class ContentSecurityPolicy {
  static createNonce(): string {
    return Buffer.from(crypto.randomUUID()).toString('base64');
  }

  static build(nonce: string): string {
    const supabaseOrigin = new URL(PublicConfig.supabaseUrl).origin;
    const supabaseSocket = supabaseOrigin.replace(/^https/, 'wss');
    const developmentScriptAllowance = PublicConfig.isProduction ? '' : " 'unsafe-eval'";
    const directives = [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${developmentScriptAllowance}`,
      // React sets style attributes and next/font injects style tags.
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: ${supabaseOrigin} https://*.tile.openstreetmap.org https://tile.openstreetmap.org`,
      "font-src 'self' data:",
      `connect-src 'self' ${supabaseOrigin} ${supabaseSocket}`,
      "frame-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ];
    if (PublicConfig.isProduction) directives.push('upgrade-insecure-requests');
    return directives.join('; ');
  }
}
