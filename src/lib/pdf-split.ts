/** Extracting pages and splitting one PDF into several, on top of LibPDF. */

import { throwIfAborted } from './cancellation.ts';
import {
    loadPdfDocument,
    pdfBlob,
    pickPages,
    type OperationOptions,
    type PdfSource,
} from './pdf-document.ts';
import { renamePdf, type NamedBlob } from './shared.ts';

export interface SplitPart extends NamedBlob {
    /** 1-based pages of the original document contained in this part. */
    pages: number[];
}

/** Copies the selected pages into one new document. */
export async function extractPages(
    source: PdfSource,
    pages: number[],
    { onProgress, signal }: OperationOptions = {},
): Promise<Blob> {
    const checkpoint = (percent: number) => {
        throwIfAborted(signal);
        onProgress?.(percent);
    };

    checkpoint(20);
    const original = await loadPdfDocument(source);
    checkpoint(40);
    const selection = await pickPages(original, pages);
    checkpoint(70);
    const bytes = await selection.save();
    checkpoint(100);
    return pdfBlob(bytes);
}

/** Writes every selected page to its own file, parsing the original only once. */
export async function splitIntoSinglePages(
    file: File,
    pages: number[],
    { onProgress, signal }: OperationOptions = {},
): Promise<SplitPart[]> {
    throwIfAborted(signal);
    const original = await loadPdfDocument(file);
    const parts: SplitPart[] = [];

    for (const page of pages) {
        throwIfAborted(signal);
        const single = await pickPages(original, [page]);
        parts.push({
            pages: [page],
            fileName: renamePdf(file.name, `_page_${page}.pdf`),
            blob: pdfBlob(await single.save()),
        });
        onProgress?.((parts.length / pages.length) * 100);
    }
    return parts;
}

/** Combines the selected pages into a single part. */
export async function splitIntoOneFile(
    file: File,
    pages: number[],
    options?: OperationOptions,
): Promise<SplitPart[]> {
    const label = pages.length === 1 ? `_page_${pages[0]}` : `_pages_${pages[0]}-${pages.at(-1)}`;
    return [{
        pages,
        fileName: renamePdf(file.name, `${label}.pdf`),
        blob: await extractPages(file, pages, options),
    }];
}
