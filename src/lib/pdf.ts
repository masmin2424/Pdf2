// pdf.js setup. The legacy build also runs in older company browsers.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask } from 'pdfjs-dist';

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
