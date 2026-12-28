import assert from 'node:assert/strict';
import test from 'node:test';

import { PDFDocument } from 'pdf-lib';

import { cropPdf } from '../src/lib/pdf-crop.ts';
import { applyVisibleSignature } from '../src/lib/pdf-signature.ts';

async function createPdfLibFixture(): Promise<Uint8Array> {
    const pdf = await PDFDocument.create();
    pdf.addPage([300, 400]);
    return pdf.save();
}

test('crop adapter persists a percentage-based crop box', async () => {
    const result = await cropPdf(await createPdfLibFixture(), {
        zones: { 1: { x: 10, y: 20, w: 50, h: 40 } },
    });
    const pdf = await PDFDocument.load(await result.arrayBuffer());
    const cropBox = pdf.getPage(0).getCropBox();

    assert.deepEqual(cropBox, { x: 30, y: 160, width: 150, height: 160 });
});

test('crop adapter rejects invalid crop zones', async () => {
    await assert.rejects(
        cropPdf(await createPdfLibFixture(), {
            zones: { 1: { x: 80, y: 20, w: 30, h: 40 } },
        }),
        /crop zone.*invalid/i,
    );
});

test('visible-signature adapter writes a PNG mark and preserves the document', async () => {
    const onePixelPng = Uint8Array.from(Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64',
    ));
    const source = await createPdfLibFixture();
    const result = await applyVisibleSignature(source, {
        pageNumber: 1,
        signaturePng: onePixelPng,
        positionPercent: { x: 25, y: 30 },
        displaySize: { width: 120, height: 40 },
        previewSize: { width: 600, height: 800 },
    });
    const saved = new Uint8Array(await result.arrayBuffer());
    const pdf = await PDFDocument.load(saved);

    assert.equal(pdf.getPageCount(), 1);
    assert.ok(saved.byteLength > source.byteLength);
});
