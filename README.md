# PDF queue viewer

A small React demo: a queue of documents on the left; click one and its PDF
opens on the right, one page at a time, as wide as the panel, with Prev, Next
and Rotate.

The data comes from a backend over HTTP. For now that backend is a fake one
(`mock-api/`), a small Node server you start on its own, like the real
backend. The app makes real requests, which you can see in the browser's
Network tab, and the app's code doesn't know it's a mock.

Stack: TypeScript, React 19, Vite 8, Tailwind CSS 4, TanStack Query 5,
pdf.js 6. All versions are pinned exactly (no `^`), and `.npmrc` keeps it that
way.

Every choice and the reason behind it: [docs/DECISIONS.md](docs/DECISIONS.md).

## Run it

Needs Node 22.18 or newer (it runs the mock's TypeScript files directly).

```bash
npm install
```

Then use two terminals:

```bash
# terminal 1: the fake backend (http://localhost:3001)
npm run api

# terminal 2: the front-end (http://localhost:5173)
npm run dev
```

Open http://localhost:5173. Terminal 1 shows every request the front-end
makes. If the API isn't running, the queue says so and offers "Try again".

| Command | What it does |
|---|---|
| `npm run api` | the fake backend |
| `npm run dev` | the front-end, with hot reload |
| `npm run typecheck` | checks the TypeScript (app, mock, config) |
| `npm run build` | type check, then production build in `dist/` |

`npm run dev` and `npm run build` first copy pdf.js's fonts, colour profiles
and image decoders from `node_modules/pdfjs-dist` to `public/pdfjs`
(`scripts/copy-pdfjs-assets.ts`). Scanned PDFs often need them.

Vite doesn't check types while you work (your editor does); run
`npm run typecheck` before you push.

## The fake backend

| Request | Answer |
|---|---|
| `GET /api/queue` | `QueueDocument[]`: `{ id, fileName, reason, pdfUrl }`, 30 documents |
| `GET /api/documents/:id/pdf` | the PDF, with HTTP Range support |

- `mock-api/data.ts`: the documents (change the count or the reasons here).
  It uses the app's `QueueDocument` type, so the mock follows the contract.
- `mock-api/server.ts`: the server (Node only, no library), with a
  150–600 ms delay like a real network. It restarts by itself when you change
  a file in `mock-api/` (`node --watch`).
- `mock-api/pdfs/`: the three test PDFs (fake documents).

The front-end calls `/api/...` on its own address and Vite passes the calls
on to the backend (`server.proxy` in `vite.config.ts`), so no CORS setup is
needed.

## Files

```
src/
  main.tsx                     React + TanStack Query setup
  App.tsx                      layout: queue | viewer
  index.css                    @import "tailwindcss"
  lib/pdf.ts                   pdf.js setup (legacy build, worker, assets)
  features/
    queue/types.ts             QueueDocument: what the backend sends
    queue/api.ts               GET /api/queue + queueQuery (queryOptions)
    queue/Queue.tsx            the list
    viewer/PdfViewer.tsx       opens the PDF, toolbar, page state
    viewer/PdfPage.tsx         draws one page on a canvas
    viewer/useElementWidth.ts  panel width (ResizeObserver)
mock-api/                      the fake backend: npm run api
scripts/copy-pdfjs-assets.ts   copies pdf.js's support files
docs/DECISIONS.md              what we decided and why
tsconfig.app.json              TypeScript for the browser code (src/)
tsconfig.node.json             TypeScript for Node (mock-api, scripts, vite.config.ts)
```

## Connect the real backend

No code changes: start the front-end with the real backend's address.

```bash
API_URL=https://your-backend.example npm run dev
```

The backend must answer the same two requests. For fast PDFs, it should
support HTTP Range requests: pdf.js then downloads only the parts needed for
the page on screen.

## Why it stays fast

- Choosing another document closes the previous PDF and stops its download.
- Changing page, rotation or window size cancels the drawing in progress.
- Pages are drawn sharp on high-resolution screens, capped at 2× to save memory.
