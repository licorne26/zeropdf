import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const wasmSyncList = [
  {
    src: path.join(rootDir, 'node_modules/mupdf/dist/mupdf-wasm.wasm'),
    dest: path.join(rootDir, 'public/mupdf-wasm.wasm'),
    name: 'MuPDF WASM',
  },
  {
    src: path.join(rootDir, 'node_modules/@jspawn/ghostscript-wasm/gs.wasm'),
    dest: path.join(rootDir, 'public/ghostscript-wasm.wasm'),
    name: 'Ghostscript WASM',
  },
  {
    src: path.join(rootDir, 'node_modules/@jspawn/qpdf-wasm/qpdf.wasm'),
    dest: path.join(rootDir, 'public/qpdf-wasm.wasm'),
    name: 'QPDF WASM',
  },
];

let syncedCount = 0;

for (const { src, dest, name } of wasmSyncList) {
  if (!fs.existsSync(src)) {
    console.warn(`[sync-wasm] Warning: Source not found for ${name} at ${src}`);
    continue;
  }

  const srcStat = fs.statSync(src);
  let shouldCopy = true;

  if (fs.existsSync(dest)) {
    const destStat = fs.statSync(dest);
    if (srcStat.size === destStat.size) {
      shouldCopy = false;
    }
  }

  if (shouldCopy) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    console.log(`[sync-wasm] Synced ${name} (${srcStat.size} bytes) -> ${path.relative(rootDir, dest)}`);
    syncedCount++;
  }
}

if (syncedCount === 0) {
  console.log('[sync-wasm] All WASM binaries are up to date.');
}
