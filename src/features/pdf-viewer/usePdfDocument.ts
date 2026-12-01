import { useEffect, useState } from 'react';
import { openPdf, type PDFDocumentProxy } from '../../lib/pdf.ts';

/** Opens the PDF bytes with pdf.js, and closes it when they change or the component goes away. */
export function usePdfDocument(bytes: ArrayBuffer | undefined) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bytes) return undefined;
    let active = true;
    const task = openPdf(bytes);
    task.promise.then(
      (doc) => {
        if (active) setPdf(doc);
      },
      (err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : String(err));
      },
    );
    return () => {
      active = false;
      setPdf(null);
      void task.destroy();
    };
  }, [bytes]);

  return { pdf, error };
}
