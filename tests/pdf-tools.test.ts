import assert from 'node:assert/strict';
import test from 'node:test';
import { PDF } from '@libpdf/core';
import { PDFDocument } from 'pdf-lib';
import { mergePdfs } from '../src/lib/pdf-merge.ts';
import { containWithin, imagesToPdf } from '../src/lib/pdf-images.ts';
import { addPageNumbers, toRoman } from '../src/lib/pdf-page-numbers.ts';
import { arrangePages, removePages, rotatePages } from '../src/lib/pdf-pages.ts';
import { splitIntoOneFile, splitIntoSinglePages } from '../src/lib/pdf-split.ts';
import { rankAttempts, type EngineAttempt } from '../src/lib/pdf-compression.ts';
import { addWatermark } from '../src/lib/pdf-watermark.ts';

/** Page n is 100 + n points wide, so pages can be told apart after an operation. */
async function samplePdf(pageCount: number, name = 'sample.pdf'): Promise<File> {
  const document = await PDFDocument.create();
  for (let page = 1; page <= pageCount; page += 1) document.addPage([100 + page, 200]);
  return new File([new Uint8Array(await document.save())], name, { type: 'application/pdf' });
}

async function pagesOf(blob: Blob): Promise<number[]> {
  const document = await PDFDocument.load(await blob.arrayBuffer());
  return document.getPages().map((page) => Math.round(page.getWidth()) - 100);
}

test('merging keeps the order of the files and reports progress up to 100', async () => {
  const progress: number[] = [];
  const merged = await mergePdfs([await samplePdf(2), await samplePdf(3)], { onProgress: (p) => progress.push(p) });
  assert.deepEqual(await pagesOf(merged), [1, 2, 1, 2, 3]);
  assert.equal(progress.at(-1), 100);
});

test('splitting creates one file per page, or one file for all of them', async () => {
  const file = await samplePdf(4, 'Report.PDF');
  const singles = await splitIntoSinglePages(file, [2, 4]);
  assert.deepEqual(singles.map((part) => part.fileName), ['Report_page_2.pdf', 'Report_page_4.pdf']);
  assert.deepEqual(await pagesOf(singles[1].blob), [4]);

  const [combined] = await splitIntoOneFile(file, [1, 3, 4]);
  assert.equal(combined.fileName, 'Report_pages_1-4.pdf');
  assert.deepEqual(await pagesOf(combined.blob), [1, 3, 4]);
});

test('pages can be arranged and removed, but one always has to stay', async () => {
  const file = await samplePdf(3);
  assert.deepEqual(await pagesOf(await arrangePages(file, [3, 1])), [3, 1]);
  assert.deepEqual(await pagesOf(await removePages(file, new Set([2]))), [1, 3]);
  await assert.rejects(removePages(file, [1, 2, 3]));
  await assert.rejects(arrangePages(file, []));
  await assert.rejects(arrangePages(file, [4]));
});

test('rotation adds to what the page already has', async () => {
  const once = await rotatePages(await samplePdf(2), new Map([[1, 270]]));
  const twice = await PDF.load(new Uint8Array(await (await rotatePages(once, new Map([[1, 180], [2, -90]]))).arrayBuffer()));
  assert.deepEqual(twice.getPages().map((page) => page.rotation), [90, 270]);
  await assert.rejects(rotatePages(once, new Map([[1, 45]])));
  await assert.rejects(rotatePages(once, new Map([[3, 90]])));
});

test('pictures are recognised by content and centred on the page', async () => {
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64',
  );
  const pdf = await imagesToPdf([new File([pixel], 'wrong-extension.jpg', { type: 'image/jpeg' })], 'letter');
  assert.deepEqual((await PDFDocument.load(await pdf.arrayBuffer())).getPage(0).getSize(), { width: 612, height: 792 });
  assert.deepEqual(
    containWithin({ width: 200, height: 100 }, { width: 100, height: 100 }),
    { width: 100, height: 50, x: 0, y: 25 },
  );
});

test('page numbers are written in the chosen format', async () => {
  assert.deepEqual([1, 4, 9, 14, 40, 1994].map(toRoman), ['i', 'iv', 'ix', 'xiv', 'xl', 'mcmxciv']);
  assert.equal(toRoman(0), '0');

  const numbered = await addPageNumbers(await samplePdf(2), {
    position: 'top-right', format: 'page-of', fontSize: 10, startFrom: 5, margin: 10,
  });
  const document = await PDF.load(new Uint8Array(await numbered.arrayBuffer()));
  assert.match(document.getPages()[0].extractText().text, /Page 5 of 6/);
});

test('a Latin watermark is real text on every page', async () => {
  const marked = await addWatermark(await samplePdf(2), {
    text: ' DRAFT ', fontSize: 20, opacity: 0.5, rotation: 0, color: { r: 1, g: 0, b: 0 }, position: 'center',
  });
  const document = await PDF.load(new Uint8Array(await marked.arrayBuffer()));
  for (const page of document.getPages()) assert.match(page.extractText().text, /DRAFT/);
});

test('compression results are ranked by size with failures last', () => {
  const entry = (label: string, size?: number): EngineAttempt => ({
    operation: 'qpdf-lossless', label, ...(size === undefined ? { error: 'broken' } : { blob: new Blob(['x'.repeat(size)]) }),
  });
  const ranked = rankAttempts([entry('big', 9), entry('failed'), entry('small', 2)]);
  assert.deepEqual(ranked.map(({ label }) => label), ['small', 'big', 'failed']);
});
