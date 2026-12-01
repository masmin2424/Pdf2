import { queryOptions } from '@tanstack/react-query';

/**
 * GET /api/documents/:id/pdf: the scanned document as a PDF.
 * The scanner works in duplex, so the pages come in pairs:
 * page 1 = sheet 1 recto, page 2 = sheet 1 verso, page 3 = sheet 2 recto…
 */
async function fetchDocumentPdf(id: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const res = await fetch(`/api/documents/${encodeURIComponent(id)}/pdf`, { signal });
  if (!res.ok) throw new Error(`The scan could not be loaded (${res.status})`);
  return res.arrayBuffer();
}

export const documentPdfQuery = (id: string) =>
  queryOptions({
    queryKey: ['documents', id, 'pdf'],
    queryFn: ({ signal }) => fetchDocumentPdf(id, signal),
    staleTime: Infinity, // a scan doesn't change while it's open
  });
