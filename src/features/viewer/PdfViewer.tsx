import { useEffect, useState } from 'react';
import { openPdf, type PDFDocumentProxy } from '../../lib/pdf.ts';
import PdfPage from './PdfPage.tsx';
import { useElementWidth } from './useElementWidth.ts';

const button =
  'cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-40';

type PdfViewerProps = {
  url: string;
  title: string;
};

// One page at a time, as wide as the panel. Use it with key={doc.id}
// so that choosing another document starts a fresh viewer.
export default function PdfViewer({ url, title }: PdfViewerProps) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageNo, setPageNo] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  const width = useElementWidth(area);

  // Open the PDF; closing it stops the download and frees the memory.
  useEffect(() => {
    let active = true;
    const task = openPdf(url);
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
      void task.destroy();
    };
  }, [url]);

  if (error) return <p className="p-4 text-red-700">The PDF could not be opened: {error}</p>;

  const pageCount = pdf?.numPages ?? 0;
  return (
    <>
      <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-3 py-2">
        <span className="mr-auto font-semibold">{title}</span>
        <button type="button" className={button} onClick={() => setPageNo((n) => n - 1)} disabled={pageNo <= 1}>
          ‹ Prev
        </button>
        <span className="tabular-nums">{pdf ? `Page ${pageNo} / ${pageCount}` : 'Loading…'}</span>
        <button type="button" className={button} onClick={() => setPageNo((n) => n + 1)} disabled={pageNo >= pageCount}>
          Next ›
        </button>
        <button type="button" className={button} onClick={() => setRotation((r) => (r + 90) % 360)}>
          Rotate ⟳
        </button>
      </div>

      <div ref={setArea} className="min-h-0 flex-1 overflow-auto p-4">
        {pdf && width > 0 && <PdfPage pdf={pdf} pageNo={pageNo} rotation={rotation} width={width} />}
      </div>
    </>
  );
}
