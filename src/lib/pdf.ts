// pdf.js setup. The legacy build also runs in older company browsers.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask } from 'pdfjs-dist';

export type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ASSETS = `${import.meta.env.BASE_URL}pdfjs/`;

/** Starts loading a PDF. Call .destroy() on the result to stop and free it. */
export function openPdf(url: string): PDFDocumentLoadingTask {
  return pdfjs.getDocument({
    url,
    // Download only the parts needed for the page on screen
    // (the server must support HTTP Range requests; most do).
    disableAutoFetch: true,
    disableStream: true,
    standardFontDataUrl: `${ASSETS}standard_fonts/`,
    cMapUrl: `${ASSETS}cmaps/`,
    wasmUrl: `${ASSETS}wasm/`,
    iccUrl: `${ASSETS}iccs/`,
  });
}

/** True when a drawing was stopped on purpose (new page, angle or size). */
export function isRenderCancelled(err: unknown): boolean {
  return err instanceof pdfjs.RenderingCancelledException;
}
