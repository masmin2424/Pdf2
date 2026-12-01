import { canvasToPng, drawPage, type PDFDocumentProxy } from '../../lib/pdf.ts';
import type { Rotation } from './viewer.ts';

const PRINT_SCALE = 150 / 72; // 150 dpi: sharp on paper, light enough to print fast

type PageToPrint = { pageNo: number; rotation: Rotation };

/**
 * Prints the pages as they look on screen (turns included). The pages are
 * drawn as images and printed with the page's own print dialog, so it works
 * even where the company turned off the browser's built-in PDF viewer.
 * The images are shown only on paper (see index.css, #print-root).
 */
export async function printPages(pdf: PDFDocumentProxy, pages: PageToPrint[]): Promise<void> {
  document.getElementById('print-root')?.remove();

  const blobs = await Promise.all(pages.map(async (p) => canvasToPng(await drawPage(pdf, p.pageNo, PRINT_SCALE, p.rotation))));
  const urls = blobs.map((blob) => URL.createObjectURL(blob));
  const root = document.createElement('div');
  root.id = 'print-root';
  const images = urls.map((url) => {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    root.append(img);
    return img;
  });
  document.body.append(root);
  await Promise.all(images.map((img) => img.decode()));

  window.addEventListener(
    'afterprint',
    () => {
      root.remove();
      for (const url of urls) URL.revokeObjectURL(url);
    },
    { once: true },
  );
  window.print();
}
