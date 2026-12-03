# Scan viewer

A small, clean React example: one call to the backend gets a scanned
document (one PDF, in pairs of pages: front, back), shown in a viewer with an
icon toolbar:

- previous / next page, view the back, front and back side by side
- zoom in / out, zoom level, fit width, fit page
- turn left / right (per page)
- copy as image, copy text, print
- the kind of each page, as a badge: **Image** (a scan), **Text** (made by
  software) or **Image + text** (a scan with OCR text, or text with a stamp).
  "Copy text" is only active on pages that have text.

| Key | Action |
|---|---|
| ← / → | previous / next page (or sheet) |
| F | view the back / front |
| S | side by side on / off |
| + / − | zoom in / out |
| 0 | back to fit page |
| R / Shift+R | turn right / left |
| Ctrl+P (Cmd+P) | print the document |

The backend is mocked with MSW, so the example runs on its own.

Stack: TypeScript, React 19, Vite 8, Tailwind CSS 4, TanStack Query 5,
pdf.js 6, lucide-react (icons), MSW 3. All versions are pinned exactly (no `^`).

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
GET /api/documents/:id/pdf  →  the document, application/pdf
```

The sample answer is a neutral 4-page document (lorem ipsum, fake
barcodes). Each page has its type as its title:

| Page | Side | Type | What it is |
|---|---|---|---|
| 1 | front | Image | a scan: one picture, no text |
| 2 | back | Image + text | a scan with OCR text on top (invisible) |
| 3 | front | Text | a page made by software |
| 4 | back | Image + text | a page made by software, with a scanned stamp |

Pages come in pairs, as the scanner works in duplex: page 1 = sheet 1 front
(recto), page 2 = sheet 1 back (verso), and so on
(`src/features/pdf-viewer/viewer.ts`).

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
  index.css                        Tailwind + print styles
  api/
    documents.ts                   GET /api/documents/:id/pdf
  features/scan-viewer/
    ScanViewer.tsx                 gets the scan, then opens the viewer
  features/pdf-viewer/             the viewer (knows nothing about the backend)
    PdfViewer.tsx                  puts it together: toolbar, pages, shortcuts
    viewer.ts                      state + what each button does (plain functions)
    Toolbar.tsx                    the icon toolbar
    IconButton.tsx                 icon + tooltip + name for screen readers
    PageView.tsx                   a page with its label (front / back) and kind
    PageKindBadge.tsx              the badge: Image, Text or Image + text
    PdfPage.tsx                    draws one page on a canvas
    copy.ts                        copy as image
    print.ts                       print as images (150 dpi)
    usePdfDocument.ts              opens the PDF bytes with pdf.js
    usePageSizes.ts                the size of each page
    usePageContents.ts             each page's kind and text (read once, kept)
    useElementSize.ts              size of the viewing area
  lib/
    pdf.ts                         pdf.js setup, drawing, reading a page's kind
  mocks/
    handlers.ts                    the fake backend (MSW)
    files/page-types.pdf           the sample: 4 pages, one of each kind
scripts/copy-pdfjs-assets.ts       copies pdf.js's fonts and decoders
docs/DECISIONS.md                  what we decided and why
.env.development                   VITE_API_MOCKS=true
```
