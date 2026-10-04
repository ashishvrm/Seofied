import type { NextConfig } from 'next';
import { SECURITY_HEADERS } from './src/server/security/SecurityHeaders';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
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
