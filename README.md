# Scan viewer: recto / verso

A small, clean React example: one call to the backend gets a scanned
document (PDF), and the app shows it sheet by sheet, recto and verso side by
side, with Previous / Next sheet.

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

Pages come in pairs, as the scanner works in duplex: page 1 = sheet 1 recto,
page 2 = sheet 1 verso, and so on (`src/features/scan-viewer/sheets.ts`).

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
    ScanViewer.tsx                 loads the scan, sheet navigation
    SheetFace.tsx                  one side (recto or verso) with its label
    PdfPage.tsx                    draws one page on a canvas
    sheets.ts                      pages ↔ sheets (recto / verso)
    usePdfDocument.ts              opens the PDF bytes with pdf.js
    useElementWidth.ts             width of a column (ResizeObserver)
  lib/
    pdf.ts                         pdf.js setup
  mocks/
    handlers.ts                    the fake backend (MSW)
    files/scan-duplex.pdf          the sample scan: 3 sheets
scripts/copy-pdfjs-assets.ts       copies pdf.js's fonts and decoders
docs/DECISIONS.md                  what we decided and why
.env.development                   VITE_API_MOCKS=true
```
