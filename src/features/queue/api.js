import { queryOptions } from '@tanstack/react-query';

// The documents to repair, from the backend. In development the fake
// backend in mock-api/ answers; later the real one does. This code stays the same.
async function fetchQueue(signal) {
  const res = await fetch('/api/queue', { signal });
  if (!res.ok) throw new Error(`The queue could not be loaded (${res.status})`);
  return res.json(); // [{ id, fileName, reason, pdfUrl }]
}

// Key and fetch function together, so every component asks for the queue the same way.
export const queueQuery = queryOptions({
  queryKey: ['queue'],
  queryFn: ({ signal }) => fetchQueue(signal),
});
