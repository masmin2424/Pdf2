// The fake backend. Each handler answers one backend call, like the real
// backend will. MSW runs them inside the browser, in development only.
import { http, HttpResponse } from 'msw/http';
import scanPdf from './files/scan-front-back.pdf?inline';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const handlers = [
  // GET /api/documents/:id/pdf → a scanned sheet: front (an invoice) and back.
  // Use the id DOC-404 to see how the app handles an error.
  http.get('/api/documents/:id/pdf', async ({ params }) => {
    await wait(400); // like a real network

    if (params.id === 'DOC-404') {
      return HttpResponse.json({ error: 'Unknown document' }, { status: 404 });
    }
    const pdf = await fetch(scanPdf).then((res) => res.arrayBuffer());
    return HttpResponse.arrayBuffer(pdf, { headers: { 'Content-Type': 'application/pdf' } });
  }),
];
