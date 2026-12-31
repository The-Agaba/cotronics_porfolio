import type { VercelConfig } from '@vercel/config/v1';

// Keep the existing deployment connected until BACKEND_URL is set in Vercel.
const backend = new URL(process.env.BACKEND_URL?.trim() || 'https://cotronicsporfolio-production.up.railway.app');
if (backend.protocol !== 'https:' || backend.username || backend.password ||
    backend.pathname !== '/' || backend.search || backend.hash) {
  throw new Error('BACKEND_URL must be an HTTPS origin without credentials, a path or a query string.');
}

export const config: VercelConfig = {
  headers: [
    { source: '/optimized/:asset*', headers: [
      { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
    ] }
  ],
  rewrites: [
    { source: '/api/:path*', destination: `${backend.origin}/api/:path*` },
    { source: '/:file(robots.txt|sitemap.xml)', destination: `${backend.origin}/api/public/:file` },
    { source: '/(.*)', destination: '/index.html' }
  ]
};
