# PDF queue viewer

A small React demo: a queue of documents on the left; click one and its PDF
opens on the right, one page at a time, as wide as the panel, with Prev, Next
and Rotate. The queue is fake data for now; the PDFs are in `public/pdfs`.

Stack: React 19, Vite 8, Tailwind CSS 4, TanStack Query 5, pdf.js 6.
All versions are pinned exactly (no `^`), and `.npmrc` keeps it that way.

## Run it

Needs Node 22.13 or newer (pdf.js 6.4 requires it).

```bash
npm install
npm run dev
```

Open http://localhost:5173.

`npm run dev` and `npm run build` first copy pdf.js's fonts, colour profiles
and image decoders from `node_modules/pdfjs-dist` to `public/pdfjs`
(`scripts/copy-pdfjs-assets.mjs`). Scanned PDFs often need them.

## Files

```
src/
  main.jsx                     React + TanStack Query setup
  App.jsx                      layout: queue | viewer
  index.css                    @import "tailwindcss"
  lib/pdf.js                   pdf.js setup (legacy build, worker, assets)
  features/
    queue/api.js               fake queue + queueQuery (queryOptions)
    queue/Queue.jsx            the list
    viewer/PdfViewer.jsx       opens the PDF, toolbar, page state
    viewer/PdfPage.jsx         draws one page on a canvas
    viewer/useElementWidth.js  panel width (ResizeObserver)
public/pdfs/                   3 test PDFs (fake documents)
```

## Connect the real backend

Only `fetchQueue` in `src/features/queue/api.js` changes: the real call is
already written there as a comment. The backend returns a list of
`{ id, fileName, reason, pdfUrl }`. For fast PDFs, the server that sends the
files should support HTTP Range requests: pdf.js then downloads only the
parts needed for the page on screen.

## Why it stays fast

- Choosing another document closes the previous PDF and stops its download.
- Changing page, rotation or window size cancels the drawing in progress.
- Pages are drawn sharp on high-resolution screens, capped at 2× to save memory.
