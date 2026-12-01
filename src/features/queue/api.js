import { queryOptions } from '@tanstack/react-query';

// Fake data for now. When the backend is ready, only fetchQueue changes.
const FAKE_QUEUE = [
  { id: 'doc-1', fileName: 'doc-1.pdf', reason: 'Barcode checksum failed', pdfUrl: '/pdfs/doc-1.pdf' },
  { id: 'doc-2', fileName: 'doc-2.pdf', reason: 'No barcode found', pdfUrl: '/pdfs/doc-2.pdf' },
  { id: 'doc-3', fileName: 'doc-3.pdf', reason: 'Page 1 is sideways', pdfUrl: '/pdfs/doc-3.pdf' },
];

async function fetchQueue(signal) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // pretend network
  return FAKE_QUEUE;

  // Real backend (the signal cancels the request if it is no longer needed):
  // const res = await fetch('/api/queue', { signal });
  // if (!res.ok) throw new Error(`The queue could not be loaded (${res.status})`);
  // return res.json();
}

// Key and fetch function together, so every component asks for the queue the same way.
export const queueQuery = queryOptions({
  queryKey: ['queue'],
  queryFn: ({ signal }) => fetchQueue(signal),
});
