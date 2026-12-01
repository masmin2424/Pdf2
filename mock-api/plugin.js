// A fake backend inside the Vite dev server. The app makes real HTTP calls
// (you see them in the browser's Network tab) and this plugin answers them,
// with a small delay like a real server. It only runs with `npm run dev`;
// the app's code doesn't know it is talking to a mock.
//
//   GET /api/queue                 → documents to repair (JSON)
//   GET /api/documents/:id/pdf     → the PDF, with HTTP Range support

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getQueue, pdfFileOf } from './data.js';

const PDF_DIR = fileURLToPath(new URL('./pdfs/', import.meta.url));

export function mockApi({ minDelay = 150, maxDelay = 600 } = {}) {
  return {
    name: 'mock-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const { pathname } = new URL(req.url, 'http://localhost');
        if (!pathname.startsWith('/api/')) return next();

        await sleep(minDelay + Math.random() * (maxDelay - minDelay));
        try {
          if (req.method === 'GET' && pathname === '/api/queue') {
            return sendJson(res, 200, getQueue());
          }
          const pdf = /^\/api\/documents\/([^/]+)\/pdf$/.exec(pathname);
          if (req.method === 'GET' && pdf) {
            const file = pdfFileOf(decodeURIComponent(pdf[1]));
            if (!file) return sendJson(res, 404, { error: 'Unknown document' });
            return await sendPdf(req, res, PDF_DIR + file);
          }
          return sendJson(res, 404, { error: `No mock for ${req.method} ${pathname}` });
        } catch (err) {
          return sendJson(res, 500, { error: err.message });
        }
      });
    },
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

// Like a real file server: whole file, or only the bytes asked for
// (pdf.js asks for parts of big files with a Range header).
async function sendPdf(req, res, path) {
  const { size } = await stat(path);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Accept-Ranges', 'bytes');

  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (!range || (!range[1] && !range[2])) {
    res.setHeader('Content-Length', size);
    createReadStream(path).pipe(res);
    return;
  }

  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    res.statusCode = 416;
    res.setHeader('Content-Range', `bytes */${size}`);
    res.end();
    return;
  }
  res.statusCode = 206;
  res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  res.setHeader('Content-Length', end - start + 1);
  createReadStream(path, { start, end }).pipe(res);
}
