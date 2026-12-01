// Copies the files pdf.js loads when a PDF needs them (fonts, colour
// profiles, image decoders) into public/pdfjs. Runs before dev and build.
import { cp, rm } from 'node:fs/promises';

const from = 'node_modules/pdfjs-dist';
const to = 'public/pdfjs';

await rm(to, { recursive: true, force: true });
for (const dir of ['standard_fonts', 'cmaps', 'wasm', 'iccs']) {
  await cp(`${from}/${dir}`, `${to}/${dir}`, { recursive: true });
}
console.log('pdf.js files copied to public/pdfjs');
