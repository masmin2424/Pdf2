// The fake backend, as its own server, like the real one will be.
// Start it with `npm run api`, then start the front-end with `npm run dev`.
// It restarts by itself when you change a file in mock-api/.
//
//   GET /api/queue                 → documents to repair (JSON)
//   GET /api/documents/:id/pdf     → the PDF, with HTTP Range support

import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getQueue, pdfFileOf } from './data.js';

const PORT = Number(process.env.PORT ?? 3001);
const MIN_DELAY = 150; // ms, like a real network
const MAX_DELAY = 600;
const PDF_DIR = fileURLToPath(new URL('./pdfs/', import.meta.url));

const server = http.createServer(async (req, res) => {
  const started = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.url} → ${res.statusCode} (${Date.now() - started} ms)`));

  const { pathname } = new URL(req.url, 'http://localhost');
  await sleep(MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY));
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

server.listen(PORT, () => console.log(`Mock API running on http://localhost:${PORT}`));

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
