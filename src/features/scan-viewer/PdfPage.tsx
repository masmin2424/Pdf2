import { useEffect, useRef } from 'react';
import { isRenderCancelled, type PDFDocumentProxy, type RenderTask } from '../../lib/pdf.ts';

// Above about 16 million pixels, browsers (Safari first) refuse to draw a
// canvas. When zoomed far in, the page is drawn a little less sharp instead.
const MAX_CANVAS_PIXELS = 16_000_000;

type PdfPageProps = {
  pdf: PDFDocumentProxy;
  pageNo: number;
  /** Width to draw the page at, in CSS pixels. */
  width: number;
};

// Draws one page at the given width, sharp on high-resolution screens.
export default function PdfPage({ pdf, pageNo, width }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let task: RenderTask | null = null;
    let cancelled = false;

    void pdf.getPage(pageNo).then((page) => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const scale = width / page.getViewport({ scale: 1 }).width;
      const css = page.getViewport({ scale });
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2, // sharp, but not huge
        Math.sqrt(MAX_CANVAS_PIXELS / (css.width * css.height)),
      );
      const viewport = page.getViewport({ scale: scale * ratio });

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(css.width)}px`;
      canvas.style.height = `${Math.floor(css.height)}px`;

      task = page.render({ canvas, viewport });
      task.promise.catch((err: unknown) => {
        if (!isRenderCancelled(err)) console.error(err);
      });
    });

    // Another page or zoom cancels the drawing still in progress.
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, pageNo, width]);

  return <canvas ref={canvasRef} className="block bg-white shadow-md" />;
}
