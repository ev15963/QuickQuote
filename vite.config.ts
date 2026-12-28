import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // The API serves this directory in production (see server/app.ts).
    outDir: 'dist/client',
    emptyOutDir: true,
  },
  server: {
    // Dev only: the frontend calls /api on its own origin and Vite forwards it
    // to the API process, so no CORS setup is needed while developing.
    proxy: {
      '/api': {
        target: `http://localhost:${process.env.PORT ?? 3000}`,
        changeOrigin: true,
      },
    },
  },
});
