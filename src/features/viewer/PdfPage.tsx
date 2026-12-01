import { useEffect, useRef } from 'react';
import { isRenderCancelled, type PDFDocumentProxy, type RenderTask } from '../../lib/pdf.ts';

type PdfPageProps = {
  pdf: PDFDocumentProxy;
  pageNo: number;
  /** Extra turn chosen by the user: 0, 90, 180 or 270. */
  rotation: number;
  /** Width to fill, in CSS pixels. */
  width: number;
};

// Draws one page as wide as `width`, sharp on high-resolution screens.
export default function PdfPage({ pdf, pageNo, rotation, width }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let task: RenderTask | null = null;
    let cancelled = false;

    void pdf.getPage(pageNo).then((page) => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const angle = (page.rotate + rotation) % 360;
      const fit = width / page.getViewport({ scale: 1, rotation: angle }).width;
      const ratio = Math.min(window.devicePixelRatio || 1, 2); // sharp, but not huge
      const viewport = page.getViewport({ scale: fit * ratio, rotation: angle });

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
      canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;

      task = page.render({ canvas, viewport });
      task.promise.catch((err: unknown) => {
        if (!isRenderCancelled(err)) console.error(err);
      });
    });

    // A new page, angle or width cancels the drawing still in progress.
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, pageNo, rotation, width]);

  return <canvas ref={canvasRef} className="mx-auto block bg-white shadow-md" />;
}
