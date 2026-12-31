import { cp, mkdir, writeFile } from 'node:fs/promises';

// Generate Vercel's Build Output API routes without exposing configuration to the client.
if (process.env.VERCEL === '1') {
  const backend = new URL(process.env.BACKEND_URL?.trim() || 'https://cotronicsporfolio-production.up.railway.app');
  if (backend.protocol !== 'https:' || backend.username || backend.password ||
      backend.pathname !== '/' || backend.search || backend.hash) {
    throw new Error('BACKEND_URL must be an HTTPS origin without credentials, a path or a query string.');
  }
  const output = '.vercel/output';
  const routes = [
    { src: '^/api/(.*)$', dest: backend.origin + '/api/$1' },
    { src: '^/(robots[.]txt|sitemap[.]xml)$', dest: backend.origin + '/api/public/$1' },
    { src: '^/optimized/(.*)$', headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true },
    { handle: 'filesystem' },
    { src: '^/.*$', dest: '/index.html' }
  ];
  await mkdir(output, { recursive: true });
  await cp('dist', output + '/static', { recursive: true });
  await writeFile(output + '/config.json', JSON.stringify({ version: 3, routes }, null, 2));
}
