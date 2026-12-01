# PDF queue viewer

A small React demo: a queue of documents on the left; click one and its PDF
opens on the right, one page at a time, as wide as the panel, with Prev, Next
and Rotate.

The data comes from a backend over HTTP. For now that backend is a fake one
inside the Vite dev server (`mock-api/`): the app makes real requests, which
you can see in the browser's Network tab, and the mock answers them with a
small delay. The app's code doesn't know it's a mock.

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

## The fake backend

| Request | Answer |
|---|---|
| `GET /api/queue` | `[{ id, fileName, reason, pdfUrl }]`, 30 documents |
| `GET /api/documents/:id/pdf` | the PDF, with HTTP Range support |

- `mock-api/data.js`: the documents (change the count or the reasons here).
- `mock-api/plugin.js`: the Vite plugin that answers `/api/*` with a
  150–600 ms delay (`mockApi({ minDelay, maxDelay })` in `vite.config.js`).
- `mock-api/pdfs/`: the three test PDFs (fake documents).

It only runs with `npm run dev`; `npm run build` doesn't include it.

## Files

```
src/
  main.jsx                     React + TanStack Query setup
  App.jsx                      layout: queue | viewer
  index.css                    @import "tailwindcss"
  lib/pdf.js                   pdf.js setup (legacy build, worker, assets)
  features/
    queue/api.js               GET /api/queue + queueQuery (queryOptions)
    queue/Queue.jsx            the list
    viewer/PdfViewer.jsx       opens the PDF, toolbar, page state
    viewer/PdfPage.jsx         draws one page on a canvas
    viewer/useElementWidth.js  panel width (ResizeObserver)
mock-api/                      the fake backend (dev only)
```

## Connect the real backend

No app code changes. In `vite.config.js`, remove `mockApi()` and send `/api`
to the real backend with the proxy line that is already there as a comment.
The backend must answer the same two requests. For fast PDFs, it should
support HTTP Range requests: pdf.js then downloads only the parts needed for
the page on screen.

## Why it stays fast

- Choosing another document closes the previous PDF and stops its download.
- Changing page, rotation or window size cancels the drawing in progress.
- Pages are drawn sharp on high-resolution screens, capped at 2× to save memory.
