import type { PDFDocumentProxy } from '../../lib/pdf.ts';
import PdfPage from './PdfPage.tsx';
import { isFront, type Rotation } from './viewer.ts';

type PageViewProps = {
  pdf: PDFDocumentProxy;
  /** null: the back that doesn't exist (scan ending on a front). */
  pageNo: number | null;
  scale: number;
  rotation: Rotation;
};

// A page with its label: "Front · page 1" or "Back · page 2".
export default function PageView({ pdf, pageNo, scale, rotation }: PageViewProps) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {pageNo === null ? 'Back' : `${isFront(pageNo) ? 'Front' : 'Back'} · page ${pageNo}`}
        {rotation !== 0 && ` · turned ${rotation}°`}
      </figcaption>
      {pageNo === null ? (
        <p className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
          No back side: the scan ends on a front page.
        </p>
      ) : (
        <PdfPage pdf={pdf} pageNo={pageNo} scale={scale} rotation={rotation} />
      )}
    </figure>
  );
}
