/**
 * The engines behind the compressor. Runs inside `pdf-compression.worker.ts`.
 *
 * Every worker lives for one operation, so engines are created fresh and nothing
 * has to be cached or cleaned out of the WASM file systems.
 */

import { PDFDocument } from 'pdf-lib';
import type { CompressionWorkerOperation, RasterSettings } from './pdf-compression-worker-protocol.ts';

type Engine = (input: Uint8Array, raster: RasterSettings) => Promise<Uint8Array>;

// --- Command-line tools compiled to WebAssembly -----------------------------------

const INPUT_PATH = '/in.pdf';
const OUTPUT_PATH = '/out.pdf';

async function runCli(
  name: string,
  createTool: EmscriptenCliFactory,
  wasmUrl: string,
  args: string[],
  input: Uint8Array,
): Promise<Uint8Array> {
  const log: string[] = [];
  const tool = await createTool({
    locateFile: (fileName, directory) => (fileName.endsWith('.wasm') ? wasmUrl : directory + fileName),
    print: () => {},
    printErr: (line) => log.push(line),
  });

  tool.FS.writeFile(INPUT_PATH, input);
  const exitCode = tool.callMain(args);
  if (exitCode !== 0) {
    throw new Error([`${name} failed with exit code ${exitCode}`, ...log.slice(-1)].join(': '));
  }
  return tool.FS.readFile(OUTPUT_PATH);
}

const QPDF_ARGS = [
  '--recompress-flate',
  '--compression-level=9',
  '--object-streams=generate',
  '--stream-data=compress',
];

const qpdf: Engine = async (input) => {
  const { default: createQpdf } = await import('@jspawn/qpdf-wasm');
  return runCli('QPDF', createQpdf, '/qpdf-wasm.wasm', [...QPDF_ARGS, INPUT_PATH, OUTPUT_PATH], input);
};

/** Keeps every image at full resolution and only swaps in lossless filters. */
const LOSSLESS_IMAGE_ARGS = [
  ...['Color', 'Gray', 'Mono'].map((kind) => `-dDownsample${kind}Images=false`),
  ...['Color', 'Gray'].flatMap((kind) => [
    `-dAutoFilter${kind}Images=false`,
    `-d${kind}ImageFilter=/FlateEncode`,
  ]),
  '-dMonoImageFilter=/CCITTFaxEncode',
];

const ghostscript = (presetArgs: string[]): Engine => async (input) => {
  const { default: createGhostscript } = await import('@jspawn/ghostscript-wasm');
  return runCli('Ghostscript', createGhostscript, '/ghostscript-wasm.wasm', [
    '-q',
    '-dBATCH',
    '-dNOPAUSE',
    '-sDEVICE=pdfwrite',
    '-dSubsetFonts=true',
    '-dCompressFonts=true',
    '-dDetectDuplicateImages=true',
    ...presetArgs,
    `-sOutputFile=${OUTPUT_PATH}`,
    INPUT_PATH,
  ], input);
};

// --- MuPDF ------------------------------------------------------------------------

async function loadMupdf() {
  // MuPDF instantiates itself on import and only looks at this global for options.
  Object.assign(globalThis, {
    $libmupdf_wasm_Module: {
      locateFile: (fileName: string, directory: string) =>
        fileName.endsWith('.wasm') ? '/mupdf-wasm.wasm' : directory + fileName,
    },
  });
  return import('mupdf');
}

const mupdfCleanup: Engine = async (input) => {
  const mupdf = await loadMupdf();
  const document = mupdf.Document.openDocument(input, 'application/pdf').asPDF();
  if (!document) throw new Error('MuPDF does not recognise this file as a PDF');
  // garbage=4 drops unused objects and merges identical ones, streams included.
  const saved = document.saveToBuffer('garbage=4,clean=yes,compress=yes');
  // Copy out of the WASM heap before anything else can move it.
  return saved.asUint8Array().slice();
};

/** Replaces each page with a JPEG of itself: the smallest result, at the cost of selectable text. */
const mupdfRasterize: Engine = async (input, { dpi, jpegQuality }) => {
  const mupdf = await loadMupdf();
  const original = mupdf.Document.openDocument(input, 'application/pdf');
  const output = await PDFDocument.create();
  const zoom = mupdf.Matrix.scale(dpi / 72, dpi / 72);

  for (let index = 0; index < original.countPages(); index += 1) {
    const page = original.loadPage(index);
    const [left, top, right, bottom] = page.getBounds();
    const pixmap = page.toPixmap(zoom, mupdf.ColorSpace.DeviceRGB, false);
    const picture = await output.embedJpg(pixmap.asJPEG(jpegQuality));
    // Pixmaps are large; free them now instead of waiting for the garbage collector.
    pixmap.destroy();
    page.destroy();

    const size = { width: right - left, height: bottom - top };
    output.addPage([size.width, size.height]).drawImage(picture, { x: 0, y: 0, ...size });
  }
  return output.save();
};

// --- pdf-lib ----------------------------------------------------------------------

const pdfLibRewrite: Engine = async (input) => {
  const document = await PDFDocument.load(input, { updateMetadata: false });
  return document.save({ useObjectStreams: true, updateFieldAppearances: false, addDefaultPage: false });
};

export const ENGINES: Record<CompressionWorkerOperation, Engine> = {
  'mupdf-lossless': mupdfCleanup,
  'mupdf-extreme': mupdfRasterize,
  'pdf-lib-lossless': pdfLibRewrite,
  'qpdf-lossless': qpdf,
  'ghostscript-lossless': ghostscript(LOSSLESS_IMAGE_ARGS),
  'ghostscript-recommended': ghostscript(['-dPDFSETTINGS=/ebook', '-dCompatibilityLevel=1.5']),
  'ghostscript-extreme': ghostscript(['-dPDFSETTINGS=/screen', '-dCompatibilityLevel=1.4']),
};
