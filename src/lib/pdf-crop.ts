/** PDF crop adapter. pdf-lib remains isolated here until LibPDF exposes page box setters. */

import { PDFDocument } from 'pdf-lib';

import type { PdfSource } from './pdf-document';

export interface CropZone {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface CropProgress {
    completed: number;
    totalJobs: number;
    pageNumber: number;
    totalPages: number;
}

export interface CropPdfOptions {
    zones: Readonly<Record<number, CropZone>>;
    applyToAll?: boolean;
    activeZone?: CropZone | null;
    onProgress?: (progress: CropProgress) => void;
}

function isValidZone(zone: CropZone): boolean {
    return [zone.x, zone.y, zone.w, zone.h].every(Number.isFinite)
        && zone.w > 0
        && zone.h > 0
        && zone.x >= 0
        && zone.y >= 0
        && zone.x + zone.w <= 100
        && zone.y + zone.h <= 100;
}

export async function cropPdf(source: PdfSource, options: CropPdfOptions): Promise<Blob> {
    const bytes = source instanceof Uint8Array
        ? source
        : source instanceof ArrayBuffer
            ? new Uint8Array(source)
            : new Uint8Array(await source.arrayBuffer());
    const pdf = await PDFDocument.load(bytes);
    const totalPages = pdf.getPageCount();
    const jobs: Array<{ pageIndex: number; zone: CropZone }> = [];

    if (options.applyToAll && options.activeZone) {
        if (!isValidZone(options.activeZone)) throw new Error('The crop zone is invalid.');
        for (let pageIndex = 0; pageIndex < totalPages; pageIndex += 1) {
            jobs.push({ pageIndex, zone: options.activeZone });
        }
    } else {
        for (const [pageNumberValue, zone] of Object.entries(options.zones)) {
            const pageNumber = Number(pageNumberValue);
            if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > totalPages) continue;
            if (!isValidZone(zone)) throw new Error(`The crop zone for page ${pageNumber} is invalid.`);
            jobs.push({ pageIndex: pageNumber - 1, zone });
        }
        jobs.sort((a, b) => a.pageIndex - b.pageIndex);
    }

    if (jobs.length === 0) {
        throw new Error('No crop zones defined. Draw a crop rectangle on at least one page.');
    }

    for (let index = 0; index < jobs.length; index += 1) {
        const { pageIndex, zone } = jobs[index];
        const page = pdf.getPage(pageIndex);
        const { width, height } = page.getSize();
        const left = (zone.x / 100) * width;
        const bottom = ((100 - zone.y - zone.h) / 100) * height;
        const right = ((zone.x + zone.w) / 100) * width;
        const top = height - (zone.y / 100) * height;

        page.setCropBox(left, bottom, right - left, top - bottom);
        options.onProgress?.({
            completed: index + 1,
            totalJobs: jobs.length,
            pageNumber: pageIndex + 1,
            totalPages,
        });
    }

    return new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' });
}
