import {
  ChevronLeft,
  ChevronRight,
  ClipboardType,
  Columns2,
  Copy,
  FlipHorizontal2,
  Printer,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import IconButton from './IconButton.tsx';
import {
  canFlip,
  canGo,
  isFront,
  sheetCountOf,
  sheetOf,
  zoomStep,
  ZOOM_STEPS,
  type ViewerAction,
  type ViewerState,
  type Zoom,
} from './viewer.ts';

type ToolbarProps = {
  title: string;
  state: ViewerState;
  /** Current scale, 1 = 100%. */
  scale: number;
  /** Short message after copy or print. */
  status: string;
  onAction: (action: ViewerAction) => void;
  onCopy: () => void;
  /** False when the pages on screen have no text (a scan without OCR). */
  canCopyText: boolean;
  onCopyText: () => void;
  onPrint: () => void;
};

const Divider = () => <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />;

export default function Toolbar({
  title,
  state,
  scale,
  status,
  onAction,
  onCopy,
  canCopyText,
  onCopyText,
  onPrint,
}: ToolbarProps) {
  const percent = `${Math.round(scale * 100)}%`;
  const onPage = state.layout === 'page';
  const zoomIn = zoomStep(scale, 1);
  const zoomOut = zoomStep(scale, -1);
  const setZoom = (zoom: Zoom) => onAction({ type: 'setZoom', zoom });

  return (
    <header className="flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-slate-200 bg-white px-3 py-2">
      <h1 className="basis-full truncate px-1 font-semibold md:mr-auto md:basis-auto">{title}</h1>

      <div role="group" aria-label="Pages" className="flex items-center">
        <IconButton
          icon={ChevronLeft}
          label={onPage ? 'Previous page' : 'Previous sheet'}
          shortcut="←"
          onClick={() => onAction({ type: 'previous' })}
          disabled={!canGo(state, -1)}
        />
        <span className="min-w-24 text-center tabular-nums">
          {onPage
            ? `Page ${state.page} of ${state.pageCount}`
            : `Sheet ${sheetOf(state.page)} of ${sheetCountOf(state.pageCount)}`}
        </span>
        <IconButton
          icon={ChevronRight}
          label={onPage ? 'Next page' : 'Next sheet'}
          shortcut="→"
          onClick={() => onAction({ type: 'next' })}
          disabled={!canGo(state, 1)}
        />
      </div>
      <Divider />
      <IconButton
        icon={FlipHorizontal2}
        label={isFront(state.page) ? 'View the back' : 'View the front'}
        shortcut="F"
        onClick={() => onAction({ type: 'flip' })}
        disabled={!canFlip(state)}
      />
      <IconButton
        icon={Columns2}
        label="Front and back side by side"
        shortcut="S"
        onClick={() => onAction({ type: 'toggleLayout' })}
        pressed={!onPage}
      />
      <Divider />
      <div role="group" aria-label="Zoom" className="flex items-center">
        <IconButton
          icon={ZoomOut}
          label="Zoom out"
          shortcut="−"
          onClick={() => zoomOut !== null && setZoom({ mode: 'scale', value: zoomOut })}
          disabled={zoomOut === null}
        />
        <select
          aria-label="Zoom level"
          value={state.zoom.mode === 'scale' ? String(state.zoom.value) : state.zoom.mode}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => {
            const value = event.target.value;
            setZoom(value === 'fit-width' || value === 'fit-page' ? { mode: value } : { mode: 'scale', value: Number(value) });
          }}
          className="h-9 cursor-pointer rounded-md border border-slate-300 bg-white px-2 tabular-nums focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <option value="fit-width">Fit width{state.zoom.mode === 'fit-width' ? ` · ${percent}` : ''}</option>
          <option value="fit-page">Fit page{state.zoom.mode === 'fit-page' ? ` · ${percent}` : ''}</option>
          {ZOOM_STEPS.map((step) => (
            <option key={step} value={String(step)}>
              {Math.round(step * 100)}%
            </option>
          ))}
        </select>
        <IconButton
          icon={ZoomIn}
          label="Zoom in"
          shortcut="+"
          onClick={() => zoomIn !== null && setZoom({ mode: 'scale', value: zoomIn })}
          disabled={zoomIn === null}
        />
      </div>
      <Divider />
      <IconButton icon={RotateCcw} label="Turn left" shortcut="Shift+R" onClick={() => onAction({ type: 'rotate', by: -90 })} />
      <IconButton icon={RotateCw} label="Turn right" shortcut="R" onClick={() => onAction({ type: 'rotate', by: 90 })} />
      <Divider />
      <IconButton icon={Copy} label="Copy as image" onClick={onCopy} />
      <IconButton
        icon={ClipboardType}
        label={canCopyText ? 'Copy text' : 'Copy text (no text on this page)'}
        onClick={onCopyText}
        disabled={!canCopyText}
      />
      <IconButton icon={Printer} label="Print" shortcut="Ctrl+P" onClick={onPrint} />

      <p aria-live="polite" className="min-h-5 basis-full px-1 text-xs text-slate-600 empty:hidden">
        {status}
      </p>
    </header>
  );
}
