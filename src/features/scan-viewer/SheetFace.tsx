import type { PDFDocumentProxy } from '../../lib/pdf.ts';
import PdfPage from './PdfPage.tsx';

const LABELS = { recto: 'Front · recto', verso: 'Back · verso' } as const;

type SheetFaceProps = {
  side: keyof typeof LABELS;
  pdf: PDFDocumentProxy;
  /** null when this side doesn't exist (scan ending on a front). */
  pageNo: number | null;
  /** Width of the page, in CSS pixels. */
  width: number;
};

// One side of a sheet, with its label.
export default function SheetFace({ side, pdf, pageNo, width }: SheetFaceProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {LABELS[side]}
        {pageNo !== null && ` · page ${pageNo}`}
      </figcaption>
      {pageNo === null ? (
        <p className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
          No back side: the scan ends on a front page.
        </p>
      ) : (
        <PdfPage pdf={pdf} pageNo={pageNo} width={width} />
      )}
    </figure>
  );
}
