// What the fake backend knows: a folder of scanned documents waiting for a
// barcode repair. Each one points to one of the three test PDFs.

const SAMPLES = [
  { file: 'doc-1.pdf', reason: 'Barcode checksum failed' },
  { file: 'doc-2.pdf', reason: 'No barcode found' },
  { file: 'doc-3.pdf', reason: 'Page 1 is sideways' },
];

const DOCUMENTS = Array.from({ length: 30 }, (_, i) => {
  const n = String(i + 1).padStart(6, '0');
  const sample = SAMPLES[i % SAMPLES.length];
  return {
    id: `DOC-${n}`,
    fileName: `scan-${n}.pdf`,
    reason: sample.reason,
    pdfUrl: `/api/documents/DOC-${n}/pdf`,
    file: sample.file, // stays on the server, not sent to the browser
  };
});

/** GET /api/queue: what the browser receives. */
export function getQueue() {
  return DOCUMENTS.map(({ file, ...doc }) => doc);
}

/** The PDF file behind a document id, or null if the id is unknown. */
export function pdfFileOf(id) {
  return DOCUMENTS.find((doc) => doc.id === id)?.file ?? null;
}
