// pdf.js setup. The legacy build also runs in older company browsers.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';

export type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ASSETS = `${import.meta.env.BASE_URL}pdfjs/`;

/** Opens a PDF from its bytes. Call .destroy() on the result to free it. */
export function openPdf(bytes: ArrayBuffer): PDFDocumentLoadingTask {
  return pdfjs.getDocument({
    // pdf.js takes over the bytes it receives, so it gets a copy: the
    // original stays usable in TanStack Query's cache.
    data: new Uint8Array(bytes.slice(0)),
    standardFontDataUrl: `${ASSETS}standard_fonts/`,
    cMapUrl: `${ASSETS}cmaps/`,
    wasmUrl: `${ASSETS}wasm/`,
    iccUrl: `${ASSETS}iccs/`,
  });
}

/** True when a drawing was stopped on purpose (other page or new size). */
export function isRenderCancelled(err: unknown): boolean {
  return err instanceof pdfjs.RenderingCancelledException;
}

/** Draws a page on a new canvas (for copy and print). scale 1 = 72 dpi; rotation = extra turn. */
export async function drawPage(pdf: PDFDocumentProxy, pageNo: number, scale: number, rotation: number): Promise<HTMLCanvasElement> {
  const page = await pdf.getPage(pageNo);
  const viewport = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

/** What a page is made of: a picture (a scan), real text, or both. */
export type PageKind = 'image' | 'text' | 'mixed';

export type PageContent = {
  kind: PageKind;
  /** The text a person can copy; '' on an image-only page. */
  text: string;
};

// The pdf.js drawing operations that paint a picture.
const IMAGE_OPERATIONS = new Set<number>([
  pdfjs.OPS.paintImageXObject,
  pdfjs.OPS.paintImageXObjectRepeat,
  pdfjs.OPS.paintInlineImageXObject,
  pdfjs.OPS.paintInlineImageXObjectGroup,
  pdfjs.OPS.paintImageMaskXObject, // black-and-white scans are often stored this way
  pdfjs.OPS.paintImageMaskXObjectGroup,
  pdfjs.OPS.paintImageMaskXObjectRepeat,
]);

/** Reads a page to find its kind and its text. Any page can be any kind. */
export async function readPageContent(pdf: PDFDocumentProxy, pageNo: number): Promise<PageContent> {
  const page = await pdf.getPage(pageNo);
  const { items } = await page.getTextContent();
  const text = items
    .map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : ''))
    .join('')
    .trim();

  // No text: a picture for us (a scan, or rarely only lines or nothing).
  if (!text) return { kind: 'image', text };

  // Text: is there also a picture? (A scan under OCR text, a logo, a stamp.)
  // Only pages with text need this second, slower check.
  const { fnArray } = await page.getOperatorList();
  const hasPicture = fnArray.some((operation) => IMAGE_OPERATIONS.has(operation));
  return { kind: hasPicture ? 'mixed' : 'text', text };
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The image could not be made'))), 'image/png');
  });
}
