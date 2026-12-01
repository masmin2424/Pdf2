import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.tsx';
import './index.css';

// In development, the fake backend (src/mocks) answers /api calls.
// It must be ready before the app makes its first call.
async function enableMocks(): Promise<void> {
  if (!import.meta.env.DEV || import.meta.env.VITE_API_MOCKS !== 'true') return;
  const { network } = await import('virtual:msw');
  if (!network) return; // only defined in development
  const { handlers } = await import('./mocks/handlers.ts');
  network.configure({ handlers });
  await network.enable();
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

await enableMocks();

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no element with id "root"');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
