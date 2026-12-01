import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { msw } from 'msw/vite';

// The real backend, used when the mocks are off (VITE_API_MOCKS=false).
const API_URL = process.env.API_URL ?? 'http://localhost:8080';

export default defineConfig({
  // msw(): serves MSW's worker in development; does nothing in production.
  plugins: [react(), tailwindcss(), msw()],
  server: {
    // The browser calls /api on the front-end's own address and Vite passes
    // it on to the backend, so no CORS setup is needed.
    proxy: { '/api': API_URL },
  },
});
