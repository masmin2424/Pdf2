import { canvasToPng, drawPage, type PDFDocumentProxy } from '../../lib/pdf.ts';
import type { Rotation } from './viewer.ts';

const COPY_SCALE = 2; // 144 dpi: sharp enough to paste in a mail or a ticket
const GAP = 24 * COPY_SCALE;

type PageToCopy = { pageNo: number; rotation: Rotation };

/** Copies what is on screen (one page, or front and back side by side) as an image. */
export async function copyPagesAsImage(pdf: PDFDocumentProxy, pages: PageToCopy[]): Promise<void> {
  // Some browsers (Safari) want the clipboard call right away, with the
  // image still being made: so it gets a promise.
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': makeImage(pdf, pages) })]);
}

async function makeImage(pdf: PDFDocumentProxy, pages: PageToCopy[]): Promise<Blob> {
  const canvases = await Promise.all(pages.map((p) => drawPage(pdf, p.pageNo, COPY_SCALE, p.rotation)));
  const image = document.createElement('canvas');
  image.width = canvases.reduce((sum, c) => sum + c.width, 0) + GAP * (canvases.length - 1);
  image.height = Math.max(...canvases.map((c) => c.height));
  const context = image.getContext('2d');
  if (!context) throw new Error('The image could not be made');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, image.width, image.height);
  let x = 0;
  for (const canvas of canvases) {
    context.drawImage(canvas, x, 0);
    x += canvas.width + GAP;
  }
  return canvasToPng(image);
}
