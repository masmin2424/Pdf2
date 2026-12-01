import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { documentPdfQuery } from '../../api/documents.ts';
import SheetFace from './SheetFace.tsx';
import { pagesOfSheet, sheetCountOf } from './sheets.ts';
import { useElementWidth } from './useElementWidth.ts';
import { usePdfDocument } from './usePdfDocument.ts';
import { FIT, zoomIn, zoomOut } from './zoom.ts';
import ZoomControls from './ZoomControls.tsx';

const GAP = 24; // px between front and back
const TWO_COLUMNS_FROM = 640; // px of free width; below it, back goes under front

const button =
  'cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-40';

type ScanViewerProps = {
  documentId: string;
};

// Gets the scan from the backend and shows the front and back of a sheet,
// with zoom. Use it with key={documentId} so another document starts fresh.
export default function ScanViewer({ documentId }: ScanViewerProps) {
  const { data: bytes, isPending, isError, error, refetch, isFetching } = useQuery(documentPdfQuery(documentId));
  const { pdf, error: openError } = usePdfDocument(bytes);
  const [sheet, setSheet] = useState(1);
  const [zoom, setZoom] = useState(FIT);
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  const areaWidth = useElementWidth(area);

  // Keyboard: + and − to zoom, 0 to fit the width again.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === '+' || event.key === '=') setZoom(zoomIn);
      else if (event.key === '-') setZoom(zoomOut);
      else if (event.key === '0') setZoom(FIT);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
  // At 100%, each side fills its column; zooming makes the pages wider and
  // the area scrolls.
  const columns = areaWidth >= TWO_COLUMNS_FROM ? 2 : 1;
  const pageWidth = Math.floor(((areaWidth - GAP * (columns - 1)) / columns) * zoom);

  return (
    <section className="flex h-full flex-col">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 bg-white px-4 py-2">
        <h1 className="basis-full font-semibold sm:mr-auto sm:basis-auto">{documentId}</h1>
        <ZoomControls zoom={zoom} onChange={setZoom} />
        {sheetCount > 1 && (
          <div className="flex items-center gap-2">
            <button type="button" className={button} onClick={() => setSheet((s) => s - 1)} disabled={sheet <= 1}>
              ‹ Previous
            </button>
            <span className="tabular-nums">
              Sheet {sheet} of {sheetCount}
            </span>
            <button type="button" className={button} onClick={() => setSheet((s) => s + 1)} disabled={sheet >= sheetCount}>
              Next ›
            </button>
          </div>
        )}
      </header>

      <div ref={setArea} className="min-h-0 flex-1 overflow-auto p-4 [scrollbar-gutter:stable] md:p-6">
        {pageWidth > 0 && (
          <div
            className="mx-auto grid w-max"
            style={{ gap: GAP, gridTemplateColumns: `repeat(${columns}, ${pageWidth}px)` }}
          >
            <SheetFace side="recto" pdf={pdf} pageNo={recto} width={pageWidth} />
            <SheetFace side="verso" pdf={pdf} pageNo={verso} width={pageWidth} />
          </div>
        )}
      </div>
    </section>
  );
}
