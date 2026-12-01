// The viewer's state and what each button does, as plain functions (no
// React): easy to read, and easy to test.

export type Layout = 'page' | 'sheet'; // one page, or front and back side by side
export type Zoom = { mode: 'fit-width' } | { mode: 'fit-page' } | { mode: 'scale'; value: number };
export type Rotation = 0 | 90 | 180 | 270;
export type Size = { width: number; height: number };

export type ViewerState = {
  pageCount: number;
  page: number; // 1-based
  layout: Layout;
  zoom: Zoom;
  /** Turns chosen by the user, per page. */
  rotations: Partial<Record<number, Rotation>>;
};

export type ViewerAction =
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'flip' }
  | { type: 'toggleLayout' }
  | { type: 'setZoom'; zoom: Zoom }
  | { type: 'rotate'; by: 90 | -90 };

export const CSS_PX_PER_PT = 96 / 72; // 100% = the paper's real size on screen
export const GAP = 24; // px between front and back
export const CAPTION = 28; // px above each page
export const TWO_COLUMNS_FROM = 640; // px; narrower, the back goes under the front
export const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const;

export function initialViewerState(pageCount: number): ViewerState {
  return { pageCount, page: 1, layout: 'page', zoom: { mode: 'fit-page' }, rotations: {} };
}

// The scanner works in duplex: page 1 = sheet 1 front, page 2 = its back,
// page 3 = sheet 2 front, and so on.
export const isFront = (page: number) => page % 2 === 1;
export const sheetOf = (page: number) => Math.ceil(page / 2);
export const sheetCountOf = (pageCount: number) => Math.ceil(pageCount / 2);

/** The other side of the same sheet, or null when the scan has no back for it. */
export function otherSide(page: number, pageCount: number): number | null {
  const other = isFront(page) ? page + 1 : page - 1;
  return other <= pageCount ? other : null;
}

/** Pages on screen: the current page, or the front and back of its sheet (null = no back). */
export function visiblePages(state: ViewerState): (number | null)[] {
  if (state.layout === 'page') return [state.page];
  const front = sheetOf(state.page) * 2 - 1;
  return [front, otherSide(front, state.pageCount)];
}

export const rotationOf = (state: ViewerState, page: number): Rotation => state.rotations[page] ?? 0;

/** Next / previous page, or sheet when front and back are shown together. */
export function canGo(state: ViewerState, direction: 1 | -1): boolean {
  const position = state.layout === 'page' ? state.page : sheetOf(state.page);
  const last = state.layout === 'page' ? state.pageCount : sheetCountOf(state.pageCount);
  return direction === 1 ? position < last : position > 1;
}

export const canFlip = (state: ViewerState) =>
  state.layout === 'page' && otherSide(state.page, state.pageCount) !== null;

export function viewerReducer(state: ViewerState, action: ViewerAction): ViewerState {
  switch (action.type) {
    case 'next':
    case 'previous': {
      const direction = action.type === 'next' ? 1 : -1;
      if (!canGo(state, direction)) return state;
      const page = state.layout === 'page' ? state.page + direction : (sheetOf(state.page) + direction) * 2 - 1;
      return { ...state, page };
    }
    case 'flip': {
      const other = otherSide(state.page, state.pageCount);
      return canFlip(state) && other !== null ? { ...state, page: other } : state;
    }
    case 'toggleLayout':
      return { ...state, layout: state.layout === 'page' ? 'sheet' : 'page' };
    case 'setZoom':
      return { ...state, zoom: action.zoom };
    case 'rotate': {
      const rotations = { ...state.rotations };
      for (const page of visiblePages(state)) {
        if (page !== null) rotations[page] = ((rotationOf(state, page) + action.by + 360) % 360) as Rotation;
      }
      return { ...state, rotations };
    }
  }
}

/** The next zoom step up or down from the current scale, or null at the end. */
export function zoomStep(scale: number, direction: 1 | -1): number | null {
  const steps = direction === 1 ? ZOOM_STEPS : [...ZOOM_STEPS].reverse();
  return steps.find((step) => (direction === 1 ? step > scale + 0.001 : step < scale - 0.001)) ?? null;
}

export function rotatedSize(size: Size, rotation: Rotation): Size {
  return rotation % 180 === 0 ? size : { width: size.height, height: size.width };
}

/** The scale (1 = 100%) for a zoom, given the free area and the pages on screen at 100%. */
export function scaleFor(zoom: Zoom, area: Size, pages: Size[], columns: number): number {
  if (zoom.mode === 'scale') return zoom.value;
  const widest = Math.max(...pages.map((page) => page.width));
  const tallest = Math.max(...pages.map((page) => page.height));
  const byWidth = (area.width - GAP * (columns - 1)) / columns / widest;
  if (zoom.mode === 'fit-width') return byWidth;
  return Math.min(byWidth, (area.height - CAPTION) / tallest);
}
