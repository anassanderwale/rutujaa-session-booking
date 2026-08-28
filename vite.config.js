import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The booking API runs as a separate Express process in development.
    // In production both are served by server/index.js on one origin, so the
    // browser only ever talks to same-origin /api — no CORS anywhere.
    proxy: {
      '/api': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  build: { outDir: 'dist', sourcemap: false },
});
