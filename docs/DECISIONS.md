# Decisions

What we decided for the barcode repair screen, and why. When a decision
changes, update its entry and note what it replaced, so the history stays
readable. Last update: 3 December 2026.

Status: **Done** = in this repo. **Later** = decided, for the next steps
(the full proof of concept in `masmin2424/Pdf` already shows these).

---

## Scope

### 1. Front-end only — Done
- **Decision:** we build the front-end. Another team builds the backend; we
  agree on the API (see 10) and use a fake backend until theirs is ready.
- **Why:** the backend is not ours to build; a shared contract lets both
  teams work at the same time.

### 2. Start with one call: one scanned document in a full viewer — Done
- **Decision:** this example does one thing: get a scanned document from the
  backend (one call, one PDF: fronts and backs) and show it in a viewer with a
  toolbar: pages, front / back, side by side, zoom and fit, turn, copy, print
  (see 24–28), with the kind of each page (see 29).
- **Why:** a small, clear base to build on. The repair queue, the page
  overview and the repair form come next (see 17–23).
- **Replaced:** an earlier version also had a repair queue, then a sample of
  three sheets; both were removed from this example to keep it focused. The
  one-sheet sample became two sheets, to show every kind of page.

## Stack and tooling

### 3. React 19 + Vite 8 — Done
- **Why:** the current standard for a React single-page app; fast dev server
  and build.

### 4. TypeScript, strict — Done
- **Decision:** the app, the mocks, the scripts and the Vite config are
  TypeScript. `npm run typecheck` (`tsc -b`) checks it, and `npm run build`
  runs the check first.
- **Why:** catches mistakes on backend data and on pdf.js options after an
  update, and makes changes safer when the real backend arrives. No runtime
  cost: Vite and Node remove the types.
- **How:** `erasableSyntaxOnly` keeps the code "JavaScript + types" (no
  `enum` or `namespace`). Two configs: `tsconfig.app.json` (browser code in
  `src/`) and `tsconfig.node.json` (Vite config and scripts, run by Node).
- **Version:** TypeScript 6.0. TypeScript 7 (the new, faster compiler) has
  just come out; we move to it once our tools support it.

### 5. Tailwind CSS 4 — Done
- **Decision:** Tailwind through `@tailwindcss/vite`, set up in CSS
  (`@import "tailwindcss"`), no config file, no PostCSS.
- **Why:** fast to style, no CSS files to maintain, only the classes used end
  up in the build.
- **Watch out:** needs Chrome/Edge 111+, Safari 16.4+, Firefox 128+. Version
  4.2.2 or newer is needed for Vite 8.

### 6. TanStack Query for every backend call — Done
- **Decision:** each backend call is a function in `src/api/` plus its
  `queryOptions` (key + fetch together); components use `useQuery`. The
  `signal` cancels a call that is no longer needed.
- **Why:** loading and error states, retries, caching and prefetching for
  free, the same way for every call.

### 7. pdf.js to draw the pages — Done
- **Decision:** `pdfjs-dist`, legacy build.
- **Why:** the reference PDF library for the web; the legacy build also runs
  in older company browsers. A colleague's viewer can replace ours later.

### 8. Exact versions, Node 22.18+ — Done
- **Decision:** versions are pinned exactly (no `^`); `.npmrc` has
  `save-exact=true`. Node 22.18 or newer.
- **Why:** everyone installs the same thing. pdf.js 6.4 needs Node 22.13+,
  MSW 3 needs Node 22+, and Node runs the `.ts` scripts directly from 22.18.

### 9. As few libraries as possible — Done
In use: React, TanStack Query, pdf.js, Tailwind, lucide-react (icons), MSW
(mocks, development only), TypeScript. Not used, on purpose:
- **clsx / tailwind-merge:** not needed yet; plain class strings.
- **axios:** `fetch` is enough.
- **A router:** one screen.
- **A state library:** `useState` and `useReducer` are enough; TanStack
  Store if shared state grows (see the POC).
- **A ready-made PDF viewer** (react-pdf, pdf.js's own viewer, paid ones):
  most pages are scans, and our toolbar shows only what operators need (front
  and back, turns, the page's kind). Reconsider if selecting and searching
  text, or annotations, become important.
  react-pdf-viewer is also ruled out for security: it only works with
  pdf.js 2.x and 3.x, older than the fix for CVE-2024-4367 (see 30), with
  older image decoders (see 31).
- **ESLint, Vitest:** not in this example yet; see "How we work" below.
- **React Compiler:** not yet; its fast Vite integration is still
  experimental, and this code needs no extra memoization.

## Backend and mocks

### 10. The API contract — Done
| Request | Answer |
|---|---|
| `GET /api/documents/:id/pdf` | the scan as `application/pdf` |

- The scanner works in duplex, so pages come in pairs: page 1 = sheet 1
  recto, page 2 = sheet 1 verso, page 3 = sheet 2 recto, and so on. A blank
  verso is still a page. The rule lives in
  `src/features/pdf-viewer/viewer.ts`.
- To ask the backend team: confirm the page order, and whether blank versos
  are kept or removed.

### 11. Mocks with MSW — Done
- **Decision:** the fake backend is MSW 3 with its official Vite plugin.
  Each backend call has one handler in `src/mocks/handlers.ts`; mock files
  (the sample PDF) are in `src/mocks/files/`.
- **On and off:** `VITE_API_MOCKS=true` in `.env.development` turns the mocks
  on with `npm run dev`. They never reach production: the plugin does nothing
  in a build and the mock code is only loaded in development.
- **Why:** the modern standard for front-end mocks. The handlers read like the
  API itself, the app code doesn't know it's mocked, the calls still show in
  the Network tab, and the same handlers can be reused in tests later.
- **Replaced:** a separate Node mock server (`npm run api`). MSW needs no
  second terminal and much less code.

### 12. The real backend — Done
- With the mocks off, Vite's proxy sends `/api` to `API_URL`:
  `VITE_API_MOCKS=false API_URL=https://… npm run dev`. The browser stays on
  one address, so no CORS setup is needed. No code change.

### 13. Errors — Done
- When the call fails, the viewer says so and offers "Try again". The mock
  answers 404 for the id `DOC-404` to try it.

## Code organisation

### 14. Folders by role — Done
```
src/api/                  one file per backend resource: fetch function + queryOptions
src/features/scan-viewer/ gets a scan from the backend and opens it
src/features/pdf-viewer/  the viewer: knows nothing about the backend, so it can be
                          reused, or swapped for another viewer, without touching the rest
src/lib/                  setup shared by features (pdf.js)
src/mocks/                MSW handlers and mock files, development only
```
- One component per file (Vite's hot reload works best that way).
- Imports include the file extension (`./viewer.ts`), like Node requires.
- Logic without React goes in plain functions, easy to test: `viewer.ts`
  holds the viewer's state and what every button does (a reducer).

### 15. Accessibility basics — Done
- Real `<button>`s, `<figure>` with a caption for each side, visible focus
  ring for keyboard users.
- The zoom buttons have names for screen readers ("Zoom in", "Zoom out"),
  and the percentage is announced when it changes.

### 16. How the PDF is loaded and drawn — Done
- **Decision:** the app downloads the whole PDF with its API call (TanStack
  Query), then gives the bytes to pdf.js.
- **Why:** one clear call, with the same error handling, caching and
  prefetching as any other call (useful later to load the next document while
  the operator works). Scans of a few sheets are small enough.
- **Replaced:** pdf.js loading the file itself from a URL with Range
  requests. Go back to that if documents get very large (tens of MB).
- Drawing: pages are drawn at the chosen zoom, sharp on high-resolution
  screens (capped at 2×); another page, zoom or turn cancels the drawing in
  progress; the PDF is closed when the viewer goes away.
- pdf.js's fonts, colour profiles and image decoders are copied to
  `public/pdfjs` before dev and build; scanned PDFs often need them (see 31).

### 24. Pages, front and back — Done
- **Decision:** two ways to look at a scan. **One page** (default): Previous /
  Next page, and "View the back / front" flips to the other side of the same
  sheet. **Side by side**: front and back of a sheet together (one under the
  other on narrow screens), Previous / Next then go by sheet.
- **Why:** one page is big and easy to read; side by side is for comparing.
- Turning (left / right) is per page: a sideways front doesn't turn its back.

### 25. Zoom and fit — Done
- **Decision:** 100% = the paper's real size on screen. Zoom in steps from 25%
  to 400%, or **Fit page** (default: the whole page visible) / **Fit width**,
  from − / + and a dropdown. One zoom for everything on screen.
- **Why:** the usual meaning of 100%, the same as other PDF viewers; fit modes
  follow the window size.
- Zooming redraws the pages, so text and barcodes stay sharp. A canvas above
  about 16 million pixels fails in some browsers (Safari first), so at the
  biggest zooms the page is drawn a little less sharp instead of not at all.

### 26. Toolbar with icons — Done
- **Decision:** icons from `lucide-react` (only the icons used end up in the
  app). Each icon button has a name for screen readers and a tooltip with its
  keyboard shortcut; on/off buttons show their state (`aria-pressed`).
- **Why:** a compact toolbar that still explains itself.

### 27. Print and copy — Done
- **Print** draws every page as an image at 150 dpi, with the turns chosen on
  screen, and opens the browser's print dialog for those images only.
  **Why:** it doesn't depend on the browser's built-in PDF viewer, which
  company browsers sometimes turn off. Ctrl+P / Cmd+P prints the document,
  not the screen.
- **Copy** puts what is on screen (one page, or front and back) on the
  clipboard as one image (144 dpi), to paste in a mail or a ticket.
- **Copy text** copies the text of the pages on screen. It is only active
  when they have text (see 29).
- **Watch out:** both use the browser (print dialog, clipboard). Check them
  once in the company's browser; some managed browsers block clipboard images.
  The app says so when copying is refused.

### 28. Keyboard shortcuts — Done
| Key | Action |
|---|---|
| ← / → | previous / next page (or sheet) |
| F | view the back / front |
| S | side by side on / off |
| + / − | zoom in / out |
| 0 | back to fit page |
| R / Shift+R | turn right / left |
| Ctrl+P (Cmd+P) | print the document |

- **Why:** operators who handle many documents go faster without the mouse.
  Shortcuts are off while typing in a field.
- **Library:** our own small hook for now (in `PdfViewer.tsx`). When the
  repair panel spreads shortcuts across the screen, use `react-hotkeys-hook`
  (stable, MIT, no dependencies). TanStack Hotkeys fits our stack best but is
  still pre-1.0 (alpha); reconsider once it is stable. Test the keys on a
  Belgian AZERTY keyboard.

### 29. Every kind of page: image, text or both — Done (kind, copy text), Later (select, search)
- **What we receive** (confirmed by the backend team): each page of a PDF can
  be any of these, and one PDF can mix them.
  - **Image:** a scan. One picture, no text.
  - **Text:** a page made by software. Real letters.
  - **Image + text:** a scan with OCR text on top (invisible), or a text page
    with a logo or a stamp.

  The backend can turn, merge, compress or OCR a scan, but the scanned part
  stays a picture: it never becomes a real text page again.
- **Decision:** one viewer for every kind (pdf.js draws whatever a page
  holds), and we decide page by page, never for the whole PDF.
- **How the viewer knows:** `readPageContent()` in `src/lib/pdf.ts` reads the
  page's text (`getTextContent()`). No text: an image. With text, it also
  looks for a picture among the page's drawing operations
  (`getOperatorList()`): text, or image + text. Scans, the usual case, need
  only the first, quick step.
- **When:** a page is read the first time it is shown, then kept, as it never
  changes (TanStack Query, `usePageContents.ts`, key = the PDF's fingerprint
  and the page number). TanStack Query is not only for backend calls: it
  caches any async work, here without any extra code.
- **What operators see:** a badge next to each page ("Image", "Text",
  "Image + text"; hover for an explanation), and "Copy text", only active when
  the page on screen has text. On a scan with OCR, the copied text is the
  OCR's and can contain mistakes.
- **Later:** selecting and searching text on the page itself (pdf.js's text
  layer). Maybe the backend sends each page's kind with the document data, so
  the queue can show it before the PDF is opened.
- **Already covered:** text pages may use fonts the PDF doesn't include; the
  fonts and character maps copied by `copy-pdfjs-assets.ts` handle that. Scans
  may use special image compressions (JBIG2, JPEG 2000); the decoders copied
  by the same script handle those (see 31).
- **Sample:** `src/mocks/files/page-types.pdf`, 4 pages, one of each kind,
  with lorem ipsum, fake barcodes and the page's type as its title (pages 2
  and 4 are both "image + text": OCR, then a stamp). Made once with a
  small script outside the project (pdf-lib), so the project needs no extra
  library.
- **To test:** real PDFs of each kind from the bank (anonymised or test
  documents). Real scans are heavier than our sample.
- **Questions for the backend team:** do you change the PDF before sending
  it (turn, merge, compress, convert)? Who adds OCR text, and to which pages?
  When a barcode is corrected, is it stamped into the PDF or only saved in the
  database? Do we get the original scan or a processed copy?

### 30. Security: we own the pdf.js version and keep it current — Done
- **Why it matters:** the PDFs come from outside the bank, and a PDF can be
  crafted to attack the program that opens it. In 2024, CVE-2024-4367 let a
  malicious PDF run JavaScript in the page as soon as pdf.js opened it. It is
  fixed from pdf.js 4.2.67 ([GitHub advisory](https://github.com/advisories/GHSA-wgrm-67xf-hhpq),
  [Codean Labs write-up](https://codeanlabs.com/blog/research/cve-2024-4367-arbitrary-js-execution-in-pdf-js/)).
- **Decision:** use pdf.js directly and pick its version ourselves (6.4
  today). Follow pdf.js security releases and update within days of a fix,
  in its own pull request, with the checks run.
- **Also:** we draw pages only, without pdf.js's link and form layers, and
  we don't run JavaScript embedded in PDFs. Add `npm audit` (or the bank's
  dependency scanner) to CI so a known flaw blocks the build.
- **Why not a wrapper:** a wrapper decides the pdf.js version for us and
  updates later. react-pdf-viewer is the extreme case: it only supports
  pdf.js 2.x and 3.x, all older than the fix.

### 31. pdf.js's extra files and image encodings — Done
- **What the files are:** pdf.js downloads them only when a PDF needs them,
  from our own server (`/pdfjs/…`), never from an outside site (CDN):

  | Folder | What it is | Used when |
  |---|---|---|
  | `standard_fonts` | fonts shaped like Helvetica, Times, Courier | a PDF uses one of these fonts without including it (pages made by software) |
  | `cmaps` | character maps (about 170) | text in some encodings, mostly Asian scripts |
  | `wasm` | decoders in WebAssembly: `openjpeg.wasm` (JPEG 2000), `jbig2.wasm` (JBIG2), `qcms_bg.wasm` (colours) | scans in those encodings |
  | `iccs` | colour profiles | images in printing colours (CMYK) |

- **Image encodings in scans:** the PDF standard has a fixed list, and
  pdf.js decodes all of it, so there is no plugin to add:

  | Encoding | Name in the PDF | Decoded by |
  |---|---|---|
  | JPEG | DCTDecode | pdf.js itself |
  | JPEG 2000 | JPXDecode | `wasm/openjpeg.wasm` |
  | JBIG2 (black and white) | JBIG2Decode | `wasm/jbig2.wasm` |
  | CCITT Group 4 (fax, black and white) | CCITTFaxDecode | pdf.js itself |
  | Flate, LZW, RunLength (lossless) | FlateDecode… | pdf.js itself |

  If a real scan shows wrong, update pdf.js: new and fixed decoders come with
  it, and the copy below picks them up.
- **How they get there:** copied from `node_modules/pdfjs-dist` before each
  dev and build (here `scripts/copy-pdfjs-assets.ts`;
  `vite-plugin-static-copy` does the same job: use one, not both). They are
  never in Git (`public/pdfjs` in `.gitignore`): the build server recreates
  them (`npm ci`, then `npm run build`) and they reach production in
  `dist/pdfjs`. In `src/lib/pdf.ts`, `standardFontDataUrl`, `cMapUrl`,
  `wasmUrl` and `iccUrl` tell pdf.js where they are.
- **Check:** with `npm run dev`, each of these downloads a file (a 404 means
  that folder is missing):
  `/pdfjs/standard_fonts/LiberationSans-Regular.ttf`,
  `/pdfjs/cmaps/78-H.bcmap`, `/pdfjs/wasm/openjpeg.wasm`,
  `/pdfjs/iccs/CGATS001Compat-v2-micro.icc`. A missing file doesn't break the
  page visibly: fonts fall back with a console warning, and a JBIG2 or
  JPEG 2000 scan stays blank. Our sample uses neither, so only this check
  proves the decoders are served.
- **The wrappers decode the same only with the same pdf.js:**
  - **react-pdf** (11.1, pdf.js 6.5): the same decoders as us, and the same
    four folders to copy and point to. The only difference: react-pdf
    chooses the pdf.js version, not us.
  - **react-pdf-viewer** (3.12, pdf.js 2.x or 3.x only): older decoders,
    from before pdf.js moved several of them to WebAssembly; no more pdf.js
    fixes; and CVE-2024-4367 (see 30). Real JBIG2 or JPEG 2000 scans are more
    likely to show badly or slowly, with no way to update.
- **Questions for the scanning team:** which compression (JPEG, JPEG 2000,
  JBIG2, CCITT G4)? Which colour mode (black and white, grayscale, colour) and
  resolution (DPI)? OCR, on which pages? PDF/A, which version? Do the scanners
  straighten (deskew), auto-rotate or remove blank pages (this changes the
  front / back pairs)? Which barcode type (Code 128, Code 39, QR,
  DataMatrix) and where on the page? Usual size per page?
- **Questions for the printing / document team:** are fonts embedded? CMYK
  images or colour profiles? Stamps or logos added as images?
- **Ask both teams** for 3 to 5 real sample PDFs (anonymised or test
  documents). Real customer documents never go in Git: keep them in a
  folder listed in `.gitignore`.

## How we work

The recommended way to run this kind of project:

- **Contract first.** A new backend call starts in `docs/DECISIONS.md` (or the
  backend team's API description), then: the fetch + `queryOptions` in
  `src/api/`, the MSW handler in `src/mocks/handlers.ts`, then the screen.
  The front-end can be finished before the backend exists.
- **Mocks cover the hard cases too:** errors, empty answers, slow answers
  (like `DOC-404`), not only the happy path.
- **Checks before every push:** `npm run typecheck` today. Next to add:
  ESLint with `typescript-eslint` (code rules), Vitest for plain logic like
  `viewer.ts`, reusing the MSW handlers for component tests, and a CI job
  running typecheck + lint + tests on every pull request.
- **Small pull requests**, one feature or fix each.
- **Decisions written here**, with the reason, when they're made.
- **Updates on purpose:** versions are pinned; update them in their own pull
  request, read the release notes, run the checks. Security fixes, pdf.js's
  first of all, are applied within days (see 30).

## Later steps (decided in the POC discussion)

### OCR — Later
- If the scans get OCR, it runs on the backend (once per document). Ask for a
  searchable PDF (then: text selection and search with pdf.js's text layer) or
  the words with their position (then: highlights, and a suggested barcode
  value read from the digits under the bars).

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

### 22. Recto / verso in the overview — Later
- One button flips all sheets to their verso; blank versos load no image.

### 23. Layout — Later
- Document list (repair queue) on the left, 5 page previews per row, repair
  panel on the right.

## Notes

### npm errors with `@undefined`
`Found: vite@undefined` (or eslint, or another package) is not a version
conflict: npm received incomplete package information, from its cache or from
the company registry (Nexus). Fix: delete `node_modules` and
`package-lock.json`, run `npm cache clean --force`, then `npm install`. Check
the registry with `npm view vite@8.4.0 version`.
