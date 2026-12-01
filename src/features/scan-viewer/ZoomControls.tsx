import { FIT, zoomIn, zoomOut } from './zoom.ts';

const button =
  'cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-default disabled:opacity-40';

type ZoomControlsProps = {
  zoom: number;
  onChange: (zoom: number) => void;
};

// − 150% + and "Fit width". Keyboard: + and − to zoom, 0 to fit (see ScanViewer).
export default function ZoomControls({ zoom, onChange }: ZoomControlsProps) {
  return (
    <div role="group" aria-label="Zoom" className="flex items-center gap-1">
      <button
        type="button"
        className={button}
        aria-label="Zoom out"
        onClick={() => onChange(zoomOut(zoom))}
        disabled={zoomOut(zoom) === zoom}
      >
        −
      </button>
      <span className="w-12 text-center tabular-nums" aria-live="polite">
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        className={button}
        aria-label="Zoom in"
        onClick={() => onChange(zoomIn(zoom))}
        disabled={zoomIn(zoom) === zoom}
      >
        +
      </button>
      <button type="button" className={button} onClick={() => onChange(FIT)} disabled={zoom === FIT}>
        Fit width
      </button>
    </div>
  );
}
