/** Visible-signature adapter. This adds an image mark; it is not a cryptographic signature. */

import { PDFDocument } from 'pdf-lib';

import type { PdfSource } from './pdf-document';

export interface ApplySignatureOptions {
    pageNumber: number;
    signaturePng: Uint8Array;
    positionPercent: { x: number; y: number };
    displaySize: { width: number; height: number };
    previewSize: { width: number; height: number };
}

export async function applyVisibleSignature(
    source: PdfSource,
    options: ApplySignatureOptions,
): Promise<Blob> {
    if (options.previewSize.width <= 0 || options.previewSize.height <= 0) {
        throw new Error('The signature preview dimensions are invalid.');
    }

    const bytes = source instanceof Uint8Array
        ? source
        : source instanceof ArrayBuffer
            ? new Uint8Array(source)
            : new Uint8Array(await source.arrayBuffer());
    const pdf = await PDFDocument.load(bytes);
    if (!Number.isInteger(options.pageNumber) || options.pageNumber < 1 || options.pageNumber > pdf.getPageCount()) {
        throw new Error('The selected signature page is out of range.');
    }

    try {
        const form = pdf.getForm();
        if (form.getFields().length > 0) {
            form.updateFieldAppearances();
            form.flatten();
        }
    } catch {
        // A malformed AcroForm should not prevent adding a visible signature.
    }

    const image = await pdf.embedPng(options.signaturePng);
    const page = pdf.getPage(options.pageNumber - 1);
    const { width, height } = page.getSize();
    const signatureWidth = (options.displaySize.width / options.previewSize.width) * width;
    const signatureHeight = (options.displaySize.height / options.previewSize.height) * height;
    const x = (options.positionPercent.x / 100) * width;
    const y = height - (options.positionPercent.y / 100) * height - signatureHeight;

    page.drawImage(image, {
        x,
        y,
        width: signatureWidth,
        height: signatureHeight,
    });

    return new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
}
