/** Page-level edits (delete, reorder, rotate) on top of LibPDF. Page numbers are 1-based. */

import { loadPdfDocument, pdfBlob, pickPages, type PdfSource } from './pdf-document.ts';
import { allPages } from './page-ranges.ts';

const QUARTER_TURNS = [0, 90, 180, 270] as const;

function assertPageExists(page: number, pageCount: number): void {
    if (!Number.isInteger(page) || page < 1 || page > pageCount) {
        throw new Error(`Page ${page} does not exist; the document has ${pageCount} pages`);
    }
}

/** Writes the document again with exactly these pages in exactly this order. */
export async function arrangePages(source: PdfSource, order: number[]): Promise<Blob> {
    const document = await loadPdfDocument(source);
    const pageCount = document.getPages().length;
    if (order.length === 0) throw new Error('The new document needs at least one page');
    for (const page of order) assertPageExists(page, pageCount);
    return pdfBlob(await (await pickPages(document, order)).save());
}

export async function removePages(source: PdfSource, unwanted: Iterable<number>): Promise<Blob> {
    const document = await loadPdfDocument(source);
    const dropped = new Set(unwanted);
    const kept = allPages(document.getPages().length).filter((page) => !dropped.has(page));
    if (kept.length === 0) throw new Error('At least one page has to stay in the document');
    return pdfBlob(await (await pickPages(document, kept)).save());
}

/** Turns pages clockwise, relative to the rotation they already have. */
export async function rotatePages(
    source: PdfSource,
    turns: ReadonlyMap<number, number>,
): Promise<Blob> {
    const document = await loadPdfDocument(source);
    const pages = document.getPages();

    for (const [pageNumber, degrees] of turns) {
        assertPageExists(pageNumber, pages.length);
        if (degrees % 90 !== 0) throw new Error(`Pages can only turn in steps of 90°, not ${degrees}°`);
        const page = pages[pageNumber - 1];
        const quarters = (page.rotation + degrees) / 90;
        page.setRotation(QUARTER_TURNS[((quarters % 4) + 4) % 4]);
    }
    return pdfBlob(await document.save());
}
