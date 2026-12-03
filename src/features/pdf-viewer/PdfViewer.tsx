import { useEffect, useEffectEvent, useReducer, useState } from 'react';
import type { PDFDocumentProxy } from '../../lib/pdf.ts';
import { copyPagesAsImage } from './copy.ts';
import PageView from './PageView.tsx';
import { printPages } from './print.ts';
import Toolbar from './Toolbar.tsx';
import { useElementSize } from './useElementSize.ts';
import { usePageContents } from './usePageContents.ts';
import { usePageSizes } from './usePageSizes.ts';
import {
  GAP,
  TWO_COLUMNS_FROM,
  initialViewerState,
  rotatedSize,
  rotationOf,
  scaleFor,
  viewerReducer,
  visiblePages,
  zoomStep,
} from './viewer.ts';

type PdfViewerProps = {
  pdf: PDFDocumentProxy;
  title: string;
};

// A PDF viewer for duplex scans: pages, front / back, zoom, turn, copy and
// print, from the toolbar or the keyboard. Each page shows its kind (image,
// text or both); "Copy text" works on the pages that have text.
export default function PdfViewer({ pdf, title }: PdfViewerProps) {
  const [state, dispatch] = useReducer(viewerReducer, pdf.numPages, initialViewerState);
  const sizes = usePageSizes(pdf);
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  const areaSize = useElementSize(area);
  const [status, setStatus] = useState('');

  const pages = visiblePages(state);
  const shownPageNos = pages.filter((pageNo) => pageNo !== null);
  const shownText = usePageContents(pdf, shownPageNos)
    .map((content) => content?.text ?? '')
    .filter((text) => text !== '')
    .join('\n\n');
  const columns = state.layout === 'sheet' && areaSize.width >= TWO_COLUMNS_FROM ? 2 : 1;
  const shownSizes = pages.flatMap((pageNo) => {
    const size = pageNo === null ? undefined : sizes?.[pageNo - 1];
    return size && pageNo !== null ? [rotatedSize(size, rotationOf(state, pageNo))] : [];
  });
  const scale = shownSizes.length > 0 && areaSize.width > 0 ? scaleFor(state.zoom, areaSize, shownSizes, columns) : 0;

  async function copy() {
    try {
      const onScreen = pages.flatMap((pageNo) => (pageNo === null ? [] : [{ pageNo, rotation: rotationOf(state, pageNo) }]));
      await copyPagesAsImage(pdf, onScreen);
      setStatus('Copied as an image. Paste it in a mail or a ticket.');
    } catch {
      setStatus('The browser did not allow copying an image here.');
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(shownText);
      setStatus('Text copied.');
    } catch {
      setStatus('The browser did not allow copying text here.');
    }
  }

  async function print() {
    setStatus('Preparing the print…');
    try {
      const all = Array.from({ length: pdf.numPages }, (_, i) => ({ pageNo: i + 1, rotation: rotationOf(state, i + 1) }));
      await printPages(pdf, all);
      setStatus('');
    } catch {
      setStatus('The print could not be prepared.');
    }
  }

  function zoomBy(direction: 1 | -1) {
    const value = zoomStep(scale, direction);
    if (value !== null) dispatch({ type: 'setZoom', zoom: { mode: 'scale', value } });
  }

  // Keyboard shortcuts (shown in the buttons' tooltips).
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.target instanceof HTMLElement && event.target.closest('input, select, textarea')) return;
    const withCtrl = event.ctrlKey || event.metaKey;
    if (withCtrl && event.key.toLowerCase() === 'p') {
      event.preventDefault(); // print the document, not the screen
      void print();
      return;
    }
    if (withCtrl || event.altKey) return;
    switch (event.key) {
      case 'ArrowRight': dispatch({ type: 'next' }); break;
      case 'ArrowLeft': dispatch({ type: 'previous' }); break;
      case 'f': dispatch({ type: 'flip' }); break;
      case 's': dispatch({ type: 'toggleLayout' }); break;
      case '+': case '=': zoomBy(1); break;
      case '-': zoomBy(-1); break;
      case '0': dispatch({ type: 'setZoom', zoom: { mode: 'fit-page' } }); break;
      case 'r': dispatch({ type: 'rotate', by: 90 }); break;
      case 'R': dispatch({ type: 'rotate', by: -90 }); break;
      default: return;
    }
    event.preventDefault();
  });
  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // A message disappears after a few seconds.
  useEffect(() => {
    if (!status || status.endsWith('…')) return undefined;
    const timer = setTimeout(() => setStatus(''), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  // Back to the top-left corner on another page.
  useEffect(() => {
    area?.scrollTo({ top: 0, left: 0 });
  }, [area, state.page, state.layout]);

  return (
    <section className="flex h-full flex-col">
      <Toolbar
        title={title}
        state={state}
        scale={scale}
        status={status}
        onAction={dispatch}
        onCopy={() => void copy()}
        canCopyText={shownText !== ''}
        onCopyText={() => void copyText()}
        onPrint={() => void print()}
      />
      <div ref={setArea} className="min-h-0 flex-1 overflow-auto p-4 [scrollbar-gutter:stable] md:p-6">
        {scale > 0 && (
          <div className="mx-auto grid w-max" style={{ gap: GAP, gridTemplateColumns: `repeat(${columns}, max-content)` }}>
            {pages.map((pageNo, i) => (
              <PageView
                key={pageNo ?? `missing-${i}`}
                pdf={pdf}
                pageNo={pageNo}
                scale={scale}
                rotation={pageNo === null ? 0 : rotationOf(state, pageNo)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
