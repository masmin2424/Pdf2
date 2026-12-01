import { useEffect, useState } from 'react';
import type { PDFDocumentProxy } from '../../lib/pdf.ts';
import { CSS_PX_PER_PT, type Size } from './viewer.ts';

/** Size of every page at 100%, in CSS pixels (null while reading them). */
export function usePageSizes(pdf: PDFDocumentProxy): Size[] | null {
  const [sizes, setSizes] = useState<Size[] | null>(null);

  useEffect(() => {
    let active = true;
    const pages = Array.from({ length: pdf.numPages }, (_, i) => pdf.getPage(i + 1));
    void Promise.all(pages).then((list) => {
      if (!active) return;
      setSizes(
        list.map((page) => {
          const viewport = page.getViewport({ scale: CSS_PX_PER_PT });
          return { width: viewport.width, height: viewport.height };
        }),
      );
    });
    return () => {
      active = false;
    };
  }, [pdf]);

  return sizes;
}
