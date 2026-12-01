import { useEffect, useRef } from 'react';

// Draws one page as wide as `width`, sharp on high-resolution screens.
export default function PdfPage({ pdf, pageNo, rotation, width }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let task = null;
    let cancelled = false;

    pdf.getPage(pageNo).then((page) => {
      if (cancelled) return;
      const angle = (page.rotate + rotation) % 360;
      const fit = width / page.getViewport({ scale: 1, rotation: angle }).width;
      const ratio = Math.min(window.devicePixelRatio || 1, 2); // sharp, but not huge
      const viewport = page.getViewport({ scale: fit * ratio, rotation: angle });

      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
      canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;

      task = page.render({ canvas, viewport });
      task.promise.catch((err) => {
        if (err?.name !== 'RenderingCancelledException') console.error(err);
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
