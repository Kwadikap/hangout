import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    target: 'es2023',
    // three.js core alone is ~600 kB minified (~155 kB gzip); well within the 25 MB budget.
    chunkSizeWarningLimit: 800,
  },
});
