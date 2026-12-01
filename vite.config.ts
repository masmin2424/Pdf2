import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Where the backend runs: the mock (npm run api) by default. For the real
// backend, start the front-end with API_URL=https://... npm run dev
const API_URL = process.env.API_URL ?? 'http://localhost:3001';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The browser calls /api on the front-end's own address; Vite passes
    // the call on to the backend, so no CORS setup is needed.
    proxy: { '/api': API_URL },
  },
});
