import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { mockApi } from './mock-api/plugin.js';

export default defineConfig({
  plugins: [react(), tailwindcss(), mockApi()],

  // When the real backend is ready: remove mockApi() above and send /api
  // to the backend instead (change the address):
  // server: { proxy: { '/api': 'http://localhost:8080' } },
});
