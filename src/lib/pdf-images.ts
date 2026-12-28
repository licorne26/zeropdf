/** Building a PDF out of JPEG and PNG pictures with pdf-lib. */

import { PDFDocument } from 'pdf-lib';
import type { OperationOptions } from './pdf-document.ts';

interface Size {
    width: number;
    height: number;
}

/** Paper sizes in points (1/72 inch). `null` makes each page as large as its picture. */
export const PAPER_SIZES = {
    a4: { label: 'A4', size: { width: 595.28, height: 841.89 } },
    letter: { label: 'Letter', size: { width: 612, height: 792 } },
    image: { label: 'Fit to Image', size: null },
} satisfies Record<string, { label: string; size: Size | null }>;

export type PaperSize = keyof typeof PAPER_SIZES;

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];

/** File extensions and MIME types lie, so the format is read from the data itself. */
function isPng(bytes: Uint8Array): boolean {
    return PNG_SIGNATURE.every((value, index) => bytes[index] === value);
}

/** Largest centred box with the picture's proportions that fits on the page. */
export function containWithin(picture: Size, page: Size): Size & { x: number; y: number } {
    const ratio = Math.min(page.width / picture.width, page.height / picture.height);
    const width = picture.width * ratio;
    const height = picture.height * ratio;
    return { width, height, x: (page.width - width) / 2, y: (page.height - height) / 2 };
}

/** One page per picture, in the given order. */
export async function imagesToPdf(
    pictures: Blob[],
    paper: PaperSize,
    { onProgress }: OperationOptions = {},
): Promise<Blob> {
    const document = await PDFDocument.create();

    for (const [index, picture] of pictures.entries()) {
        const bytes = new Uint8Array(await picture.arrayBuffer());
        const embedded = isPng(bytes) ? await document.embedPng(bytes) : await document.embedJpg(bytes);
        const pageSize: Size = PAPER_SIZES[paper].size ?? embedded;
        document
            .addPage([pageSize.width, pageSize.height])
            .drawImage(embedded, containWithin(embedded, pageSize));
        onProgress?.(((index + 1) / pictures.length) * 100);
    }

    return new Blob([new Uint8Array(await document.save())], { type: 'application/pdf' });
}
