import { useEffect, useRef } from 'react';
import { isRenderCancelled, type PDFDocumentProxy, type RenderTask } from '../../lib/pdf.ts';
import { CSS_PX_PER_PT, type Rotation } from './viewer.ts';

// Above about 16 million pixels, browsers (Safari first) refuse to draw a
// canvas. When zoomed far in, the page is drawn a little less sharp instead.
const MAX_CANVAS_PIXELS = 16_000_000;

type PdfPageProps = {
  pdf: PDFDocumentProxy;
  pageNo: number;
  /** 1 = 100%. */
  scale: number;
  /** Extra turn chosen by the user. */
  rotation: Rotation;
};

// Draws one page, sharp on high-resolution screens.
export default function PdfPage({ pdf, pageNo, scale, rotation }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let task: RenderTask | null = null;
    let cancelled = false;

    void pdf.getPage(pageNo).then((page) => {
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      const angle = (page.rotate + rotation) % 360;
      const css = page.getViewport({ scale: scale * CSS_PX_PER_PT, rotation: angle });
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2, // sharp, but not huge
        Math.sqrt(MAX_CANVAS_PIXELS / (css.width * css.height)),
      );
      const viewport = page.getViewport({ scale: scale * CSS_PX_PER_PT * ratio, rotation: angle });

      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(css.width)}px`;
      canvas.style.height = `${Math.floor(css.height)}px`;

      task = page.render({ canvas, viewport });
      task.promise.catch((err: unknown) => {
        if (!isRenderCancelled(err)) console.error(err);
      });
    });

    // Another page, zoom or turn cancels the drawing still in progress.
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, pageNo, scale, rotation]);

  return <canvas ref={canvasRef} className="block bg-white shadow-md" />;
}
