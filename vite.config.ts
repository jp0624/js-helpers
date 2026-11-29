import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync } from 'node:fs';

import { readCatalog, siteFooter } from './scripts/site-footer.mjs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'site-footer',
      async transformIndexHtml(html) {
        return html.replace('<!-- site-footer -->', siteFooter(await readCatalog()));
      },
    },
    {
      name: 'preserve-original-guide',
      closeBundle() {
        cpSync('src/_db', 'dist/data', { recursive: true });
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const catalog = id.match(/\/src\/(catalog-[a-z]+)\.json$/);
          if (catalog) return catalog[1];
          if (id.endsWith('/src/examples.json')) return 'example-catalog';
        },
      },
    },
  },
});
