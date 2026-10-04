import path from 'node:path';
import type { NextConfig } from 'next';
import { SECURITY_HEADERS } from './src/server/security/SecurityHeaders';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Component stylesheets import shared tokens and mixins with `@use 'abstracts' as *;`.
  sassOptions: { loadPaths: [path.join(process.cwd(), 'src/styles')] },
  // Pages get these (plus a nonce-based CSP) from the proxy; API routes skip the proxy.
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: Object.entries(SECURITY_HEADERS).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};

export default nextConfig;
