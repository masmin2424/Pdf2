import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { documentPdfQuery } from '../../api/documents.ts';
import SheetFace from './SheetFace.tsx';
import { pagesOfSheet, sheetCountOf } from './sheets.ts';
import { usePdfDocument } from './usePdfDocument.ts';

const button =
  'cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-40';

type ScanViewerProps = {
  documentId: string;
};

// Gets the scan from the backend and shows it sheet by sheet: recto and verso side by side
// (one under the other on narrow screens).
// Use it with key={documentId} so that another document starts on sheet 1.
export default function ScanViewer({ documentId }: ScanViewerProps) {
  const { data: bytes, isPending, isError, error, refetch, isFetching } = useQuery(documentPdfQuery(documentId));
  const { pdf, error: openError } = usePdfDocument(bytes);
  const [sheet, setSheet] = useState(1);

  if (isPending) return <p className="p-4 text-slate-500">Loading the scan…</p>;
  if (isError) {
    return (
      <div className="space-y-2 p-4">
        <p className="text-red-700">{error.message}</p>
        <button type="button" className={button} onClick={() => void refetch()} disabled={isFetching}>
          {isFetching ? 'Trying…' : 'Try again'}
        </button>
      </div>
    );
  }
  if (openError) return <p className="p-4 text-red-700">The PDF could not be opened: {openError}</p>;
  if (!pdf) return <p className="p-4 text-slate-500">Opening…</p>;

  const sheetCount = sheetCountOf(pdf.numPages);
  const { recto, verso } = pagesOfSheet(sheet, pdf.numPages);

  return (
    <section className="flex h-full flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2">
        <h1 className="basis-full font-semibold sm:mr-auto sm:basis-auto">{documentId}</h1>
        <button type="button" className={button} onClick={() => setSheet((s) => s - 1)} disabled={sheet <= 1}>
          ‹ Previous
        </button>
        <span className="tabular-nums">
          Sheet {sheet} of {sheetCount}
        </span>
        <button type="button" className={button} onClick={() => setSheet((s) => s + 1)} disabled={sheet >= sheetCount}>
          Next ›
        </button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-auto p-4 md:grid-cols-2 md:p-6">
        <SheetFace side="Recto" pdf={pdf} pageNo={recto} />
        <SheetFace side="Verso" pdf={pdf} pageNo={verso} />
      </div>
    </section>
  );
}
