import type { NextConfig } from 'next';
import path from 'node:path';

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ['@cv-ai/ui', '@cv-ai/core', '@cv-ai/contracts'],
  turbopack: { root: path.resolve(process.cwd(), '../..') },
  async redirects() {
    return [
      { source: '/inicio', destination: '/home', permanent: true },
      { source: '/demo/:path*', destination: '/explorar/:path*', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
          },
        ],
      },
    ];
  },
};
export default config;
