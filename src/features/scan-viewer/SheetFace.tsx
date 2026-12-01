import { useState } from 'react';
import type { PDFDocumentProxy } from '../../lib/pdf.ts';
import PdfPage from './PdfPage.tsx';
import { useElementWidth } from './useElementWidth.ts';

type SheetFaceProps = {
  side: 'Recto' | 'Verso';
  pdf: PDFDocumentProxy;
  /** null when this side doesn't exist (scan ending on a recto). */
  pageNo: number | null;
};

// One side of a sheet, with its label, as wide as its column.
export default function SheetFace({ side, pdf, pageNo }: SheetFaceProps) {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const width = useElementWidth(box);

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {side}
        {pageNo !== null && ` · page ${pageNo}`}
      </figcaption>
      <div ref={setBox}>
        {pageNo === null ? (
          <p className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
            No verso: the scan ends on a recto.
          </p>
        ) : (
          width > 0 && <PdfPage pdf={pdf} pageNo={pageNo} width={width} />
        )}
      </div>
    </figure>
  );
}
