/** Joining several PDFs into one, on top of LibPDF. */

import { PDF } from '@libpdf/core';
import { throwIfAborted } from './cancellation.ts';
import { loadPdfDocument, pdfBlob, type OperationOptions, type PdfSource } from './pdf-document.ts';

/** Appends each source in order. Sources are loaded one at a time to limit memory use. */
export async function mergePdfs(
    sources: PdfSource[],
    { onProgress, signal }: OperationOptions = {},
): Promise<Blob> {
    const output = PDF.create();

    for (const [index, source] of sources.entries()) {
        throwIfAborted(signal);
        const document = await loadPdfDocument(source);
        await output.copyPagesFrom(document, [...document.getPages().keys()]);
        // Saving is the last step, so never report 100% from inside the loop.
        onProgress?.(((index + 1) / (sources.length + 1)) * 100);
    }

    throwIfAborted(signal);
    const bytes = await output.save();
    throwIfAborted(signal);
    onProgress?.(100);
    return pdfBlob(bytes);
}
