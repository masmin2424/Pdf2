// The fake backend. Each handler answers one backend call, like the real
// backend will. MSW runs them inside the browser, in development only.
import { http, HttpResponse } from 'msw/http';
import samplePdf from './files/page-types.pdf?inline';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const handlers = [
  // GET /api/documents/:id/pdf → a 4-page sample (lorem ipsum, fake barcodes):
  // two sheets, front and back, one page of each kind (docs/DECISIONS.md, 29):
  //   page 1  image         a scan, no text
  //   page 2  image + text  a scan with OCR text on top (invisible)
  //   page 3  text          a page made by software
  //   page 4  text + image  a page made by software, with a scanned stamp
  // Use the id DOC-404 to see how the app handles an error.
  http.get('/api/documents/:id/pdf', async ({ params }) => {
    await wait(400); // like a real network

    if (params.id === 'DOC-404') {
      return HttpResponse.json({ error: 'Unknown document' }, { status: 404 });
    }
    const pdf = await fetch(samplePdf).then((res) => res.arrayBuffer());
    return HttpResponse.arrayBuffer(pdf, { headers: { 'Content-Type': 'application/pdf' } });
  }),
];
