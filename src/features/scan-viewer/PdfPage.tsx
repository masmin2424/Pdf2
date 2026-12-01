import { useEffect, useRef } from 'react';
import { isRenderCancelled, type PDFDocumentProxy, type RenderTask } from '../../lib/pdf.ts';

type PdfPageProps = {
  pdf: PDFDocumentProxy;
  pageNo: number;
  /** Width to fill, in CSS pixels. */
  width: number;
};

// Draws one page as wide as `width`, sharp on high-resolution screens.
export default function PdfPage({ pdf, pageNo, width }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let task: RenderTask | null = null;
    let cancelled = false;

    void pdf.getPage(pageNo).then((page) => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const fit = width / page.getViewport({ scale: 1 }).width;
      const ratio = Math.min(window.devicePixelRatio || 1, 2); // sharp, but not huge
      const viewport = page.getViewport({ scale: fit * ratio });

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
      canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;

      task = page.render({ canvas, viewport });
      task.promise.catch((err: unknown) => {
        if (!isRenderCancelled(err)) console.error(err);
      });
    });

    // Another page or a new width cancels the drawing still in progress.
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, pageNo, width]);

  return <canvas ref={canvasRef} className="block bg-white shadow-md" />;
}
