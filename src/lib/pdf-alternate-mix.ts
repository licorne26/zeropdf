/** Interleaving the pages of two PDFs, on top of LibPDF. */

import { PDF } from '@libpdf/core';
import { throwIfAborted } from './cancellation.ts';
import { loadPdfDocument, pdfBlob, type OperationOptions, type PdfSource } from './pdf-document.ts';

/**
 * Interleaves two PDFs page by page (A1, B1, A2, B2, …). When one runs out,
 * the remaining pages of the other follow in their original order.
 */
export async function alternateMixPdfs(
    fileA: PdfSource,
    fileB: PdfSource,
    { onProgress, signal }: OperationOptions = {},
): Promise<Blob> {
    throwIfAborted(signal);
    onProgress?.(10);
    const [pdfA, pdfB] = await Promise.all([
        loadPdfDocument(fileA),
        loadPdfDocument(fileB),
    ]);
    throwIfAborted(signal);

    const totalA = pdfA.getPages().length;
    const totalB = pdfB.getPages().length;

    if (totalA === 0 && totalB === 0) {
        throw new Error('Cannot mix PDFs: both documents are empty');
    }

    const newPdf = PDF.create();
    const maxPages = Math.max(totalA, totalB);

    for (let i = 0; i < maxPages; i++) {
        throwIfAborted(signal);
        if (i < totalA) {
            await newPdf.copyPagesFrom(pdfA, [i]);
        }
        if (i < totalB) {
            await newPdf.copyPagesFrom(pdfB, [i]);
        }

        if (onProgress) {
            onProgress(20 + Math.round(((i + 1) / maxPages) * 70));
        }
    }

    throwIfAborted(signal);
    onProgress?.(95);
    const savedBytes = await newPdf.save();
    throwIfAborted(signal);
    onProgress?.(100);

    return pdfBlob(savedBytes);
}
