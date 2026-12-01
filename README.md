# Scan viewer: front and back

A small, clean React example: one call to the backend gets a scanned sheet
(one PDF: page 1 = front, page 2 = back), and the app shows both sides next to
each other, with zoom (− / + / Fit width, or the keys +, − and 0).
If a scan has more sheets, Previous / Next appear.

The backend is mocked with MSW, so the example runs on its own.

Stack: TypeScript, React 19, Vite 8, Tailwind CSS 4, TanStack Query 5,
pdf.js 6, MSW 3. All versions are pinned exactly (no `^`).

Every choice and the reason behind it, plus how we work:
[docs/DECISIONS.md](docs/DECISIONS.md).

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The browser console shows `[MSW] Mocking
enabled.`, and the call appears in the Network tab.

| Command | What it does |
|---|---|
| `npm run dev` | the app, with the mocks on (hot reload) |
| `npm run typecheck` | checks the TypeScript |
| `npm run build` | type check, then production build in `dist/` (no mocks) |

## The one call

```
GET /api/documents/:id/pdf  →  the scan, application/pdf
```

Pages come in pairs, as the scanner works in duplex: page 1 = sheet 1 front
(recto), page 2 = sheet 1 back (verso), and so on
(`src/features/scan-viewer/sheets.ts`).

- `src/api/documents.ts`: the call (fetch + `queryOptions`).
- `src/mocks/handlers.ts`: the fake answer (MSW). Use the id `DOC-404` in
  `src/App.tsx` to see the error screen.

## Use the real backend

Turn the mocks off and give the backend's address; no code change:

```bash
VITE_API_MOCKS=false API_URL=https://your-backend.example npm run dev
```

Vite passes `/api` calls on to the backend, so no CORS setup is needed.

## Files

```
src/
  main.tsx                         starts the mocks (dev), then React
  App.tsx                          shows one document
  env.d.ts                         types for Vite's env and MSW
  index.css                        @import "tailwindcss"
  api/
    documents.ts                   GET /api/documents/:id/pdf
  features/scan-viewer/
    ScanViewer.tsx                 loads the scan, layout, zoom keys
    ZoomControls.tsx               − 100% + and Fit width
    zoom.ts                        the zoom steps (50% to 400%)
    SheetFace.tsx                  one side (front or back) with its label
    PdfPage.tsx                    draws one page on a canvas, at any width
    sheets.ts                      pages ↔ sheets (front / back)
    usePdfDocument.ts              opens the PDF bytes with pdf.js
    useElementWidth.ts             width of the viewing area (ResizeObserver)
  lib/
    pdf.ts                         pdf.js setup
  mocks/
    handlers.ts                    the fake backend (MSW)
    files/scan-front-back.pdf      the sample scan: one sheet, front and back
scripts/copy-pdfjs-assets.ts       copies pdf.js's fonts and decoders
docs/DECISIONS.md                  what we decided and why
.env.development                   VITE_API_MOCKS=true
```
