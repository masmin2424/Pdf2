import { queryOptions } from '@tanstack/react-query';
import type { QueueDocument } from './types.ts';

// The documents to repair, from the backend (the mock in mock-api/ for now).
async function fetchQueue(signal: AbortSignal): Promise<QueueDocument[]> {
  const res = await fetch('/api/queue', { signal });
  if (!res.ok) {
    throw new Error(
      res.status >= 500
        ? `The backend is not answering (${res.status}). Is the API running? (npm run api)`
        : `The queue could not be loaded (${res.status})`,
    );
  }
  return res.json() as Promise<QueueDocument[]>;
}

// Key and fetch function together, so every component asks for the queue the same way.
export const queueQuery = queryOptions({
  queryKey: ['queue'],
  queryFn: ({ signal }) => fetchQueue(signal),
});
