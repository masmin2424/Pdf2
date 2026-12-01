# Decisions

What we decided for the barcode repair screen, and why. When a decision
changes, update its entry and say what replaced it, so the history stays
readable. Last update: 1 December 2026.

Status: **Done** = in this repo. **Later** = decided, for the next steps
(the full proof of concept in `masmin2424/Pdf` already shows these).

---

## Scope

### 1. Front-end only — Done
- **Decision:** we build the front-end. Another team builds the backend; we
  agree on the API (see 10) and use a fake backend until theirs is ready.
- **Why:** the backend is not ours to build; a shared contract lets both
  teams work at the same time.

### 2. Start small: queue + PDF viewer — Done
- **Decision:** first a list of documents to repair and the PDF of the one
  selected. The page overview, recto/verso flip and repair form come next
  (see 17–23).
- **Why:** get the base right (fast, clean code) before adding features.

## Stack and tooling

### 3. React 19 + Vite 8 — Done
- **Why:** the current standard for a React single-page app; fast dev server
  and build.

### 4. TypeScript, strict — Done
- **Decision:** everything is TypeScript: the app, the mock API, the scripts
  and the Vite config. `npm run typecheck` (`tsc -b`) checks it, and
  `npm run build` runs the check first.
- **Why:** catches mistakes on the backend data (`doc.pdfURL` instead of
  `doc.pdfUrl`), on pdf.js options after an update, and makes changes safer
  when the real backend arrives. No runtime cost: Vite and Node remove the
  types.
- **How:** `erasableSyntaxOnly` keeps the code "JavaScript + types" (no
  `enum` or `namespace`), so Node can run the mock's `.ts` files directly.
  Two configs: `tsconfig.app.json` (browser) and `tsconfig.node.json` (Node).
- **Version:** TypeScript 6.0. TypeScript 7 (the new, faster compiler) has
  just come out; we move to it once our tools support it.

### 5. Tailwind CSS 4 — Done
- **Decision:** Tailwind through `@tailwindcss/vite`, set up in CSS
  (`@import "tailwindcss"`), no config file, no PostCSS.
- **Why:** fast to style, no CSS files to maintain, only the classes used end
  up in the build.
- **Watch out:** needs Chrome/Edge 111+, Safari 16.4+, Firefox 128+. Version
  4.2.2 or newer is needed for Vite 8.

### 6. TanStack Query for backend data — Done
- **Decision:** every backend call goes through TanStack Query, described
  with `queryOptions` (key + fetch together) and cancelled with the
  `signal` when it is no longer needed.
- **Why:** caching, loading and error states, retries, refetching; no
  home-made fetching code.

### 7. pdf.js for the PDF viewer — Done
- **Decision:** `pdfjs-dist`, legacy build.
- **Why:** the reference PDF library for the web; the legacy build also runs
  in older company browsers. A colleague's viewer can replace ours later:
  `PdfViewer` only needs `url` and `title`.

### 8. Exact versions, Node 22.18+ — Done
- **Decision:** versions are pinned exactly (no `^`); `.npmrc` has
  `save-exact=true`. Node 22.18 or newer.
- **Why:** everyone installs the same thing. pdf.js 6.4 needs Node 22.13+,
  and Node runs `.ts` files by itself from 22.18.

### 9. As few libraries as possible — Done
Not used, on purpose:
- **clsx / tailwind-merge:** not needed yet; plain class strings.
- **axios:** `fetch` is enough.
- **A router:** one screen.
- **A state library:** `useState` is enough; TanStack Store if shared state
  grows (see the POC).
- **MSW:** our own small mock server (see 11) shows real requests and needs
  no service worker (some company browsers block them).
- **ESLint:** not in this demo; add it with `typescript-eslint` in the real
  app.
- **React Compiler:** not yet; its fast Vite integration is still
  experimental, and this code needs no extra memoization.

## Backend and mock

### 10. The API contract — Done
| Request | Answer |
|---|---|
| `GET /api/queue` | `QueueDocument[]`: `{ id, fileName, reason, pdfUrl }` |
| `GET /api/documents/:id/pdf` | the PDF, with HTTP Range support |

- The type lives in `src/features/queue/types.ts`; the mock uses the same
  type, so the two can't drift apart.
- **Range support** matters: pdf.js then downloads only the parts of a big
  PDF needed for the page on screen.

### 11. The mock is a separate server — Done
- **Decision:** `mock-api/server.ts`, a small Node server with no library:
  `npm run api` (port 3001) next to `npm run dev`. 150–600 ms delay, logs
  every request, restarts when a file changes.
- **Why:** it behaves like the real backend: real HTTP requests, visible in
  the Network tab and in its terminal.

### 12. Vite passes /api to the backend — Done
- **Decision:** the app calls `/api/...` on its own address; Vite's proxy
  sends it to `API_URL` (default: the mock).
- **Why:** same address for the browser, so no CORS setup; switching to the
  real backend is `API_URL=https://… npm run dev`, with no code change.

### 13. Errors — Done
- When the backend doesn't answer, the queue says so and offers "Try again".
- The answers are not checked at runtime yet: we trust the contract. If the
  real backend sends unexpected data, add a schema check in `api.ts`.

## Code organisation

### 14. Feature folders — Done
- `src/features/queue`, `src/features/viewer`, shared code in `src/lib`.
- One component per file (Vite's hot reload works best that way).
- Imports include the file extension (`./api.ts`): Node needs it for the mock,
  and the whole project does the same.

### 15. Accessibility basics — Done
- Real `<button>`s, `aria-current` on the selected document, visible focus
  ring for keyboard users.

### 16. PDF viewer performance — Done
- The PDF opens once per document; choosing another one closes it and stops
  its download (`key={doc.id}` + `destroy()`).
- One page at a time, as wide as the panel.
- A new page, angle or window size cancels the drawing in progress.
- Sharp on high-resolution screens, capped at 2× to save memory.
- pdf.js's fonts, colour profiles and image decoders are copied to
  `public/pdfjs` before dev and build; scanned PDFs often need them.

## Later steps (decided in the POC discussion)

### 17. Overview of many pages = images from the backend — Later
- **Decision:** the overview shows page images made by the backend (about
  200 px wide for previews, 1240 px for close-ups), not PDFs. The PDF is only
  opened in the close-up viewer.
- **Why:** drawing hundreds of PDF pages in the browser is slow; images are
  fast and cache well. The backend already has the scans (TIFF/PDF).

### 18. Images always up to date — Later
- Image URLs carry the page's version, so the browser can keep them forever;
  after a repair the page gets a new version and a new image.
- While the new image is being made, the backend says so (`thumbReady`) and
  the app checks again every second.

### 19. Long lists only draw what is visible — Later
- TanStack Virtual for the document list and the page overview (thousands of
  documents, only the visible rows in the page).

### 20. Operators type the barcode — Later
- The operator reads the barcode on the page and types it; the app checks
  the format and looks the reference up while they type.

### 21. Several operators at once — Later
- A document someone else is repairing shows "Being repaired by X".
- Each change sends the version it was based on; if someone changed it in
  between, the backend answers 409 and the app reloads the document.

### 22. Recto / verso — Later
- Scans are duplex sheets. Each sheet can be flipped, and one button flips all
  of them; blank versos load no image.

### 23. Layout — Later
- Document list on the left, 5 page previews per row, repair panel on the
  right.

## Notes

### npm errors with `@undefined`
`Found: vite@undefined` (or eslint, or another package) is not a version
conflict: npm received incomplete package information, from its cache or from
the company registry (Nexus). Fix: delete `node_modules` and
`package-lock.json`, run `npm cache clean --force`, then `npm install`. Check
the registry with `npm view vite@8.4.0 version`.
