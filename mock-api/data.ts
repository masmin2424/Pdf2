// What the fake backend knows: a folder of scanned documents waiting for a
// barcode repair. Each one points to one of the three test PDFs.
// It uses the front-end's QueueDocument type, so the mock and the app can't
// drift apart.

import type { QueueDocument } from '../src/features/queue/types.ts';

type StoredDocument = QueueDocument & {
  /** The PDF in mock-api/pdfs/; stays on the server. */
  file: string;
};

const SAMPLES = [
  { file: 'doc-1.pdf', reason: 'Barcode checksum failed' },
  { file: 'doc-2.pdf', reason: 'No barcode found' },
  { file: 'doc-3.pdf', reason: 'Page 1 is sideways' },
] as const;

const DOCUMENTS: StoredDocument[] = Array.from({ length: 30 }, (_, i) => {
  const n = String(i + 1).padStart(6, '0');
  const sample = SAMPLES[i % SAMPLES.length] ?? SAMPLES[0];
  return {
    id: `DOC-${n}`,
    fileName: `scan-${n}.pdf`,
    reason: sample.reason,
    pdfUrl: `/api/documents/DOC-${n}/pdf`,
    file: sample.file,
  };
});

/** GET /api/queue: exactly what the browser receives. */
export function getQueue(): QueueDocument[] {
  return DOCUMENTS.map(({ id, fileName, reason, pdfUrl }) => ({ id, fileName, reason, pdfUrl }));
}

/** The PDF file behind a document id, or null if the id is unknown. */
export function pdfFileOf(id: string): string | null {
  return DOCUMENTS.find((doc) => doc.id === id)?.file ?? null;
}
