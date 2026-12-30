import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import assets from './src/media-manifest.json';

export default defineConfig({
  plugins: [react(), {
    name: 'initial-media',
    transformIndexHtml(html) {
      return html.replace('/api/public/media/seed/favicon.png', String(assets['/api/public/media/seed/favicon.png'][0][1]));
    },
  }],
  server: {
    port: 5173,
    proxy: {
      '/robots.txt': { target: 'http://localhost:8080', rewrite: () => '/api/public/robots.txt' },
      '/sitemap.xml': { target: 'http://localhost:8080', rewrite: () => '/api/public/sitemap.xml' },
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
