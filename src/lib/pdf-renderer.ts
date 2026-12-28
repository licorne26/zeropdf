/**
 * PDF.js rendering boundary.
 *
 * Document mutation belongs in the LibPDF-backed adapters. PDF.js is retained
 * exclusively for browser rendering and text extraction. Keeping worker setup
 * here prevents page components from importing and configuring the renderer
 * independently.
 */

import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';
import { raceWithAbort, throwIfAborted } from './cancellation.ts';

GlobalWorkerOptions.workerSrc = pdfWorker;

export async function withPdfDocument<T>(
    data: ArrayBuffer | Uint8Array,
    operation: (document: PDFDocumentProxy) => Promise<T>,
    signal?: AbortSignal,
): Promise<T> {
    throwIfAborted(signal);
    const loadingTask = getDocument({ data });
    const handleAbort = () => { void loadingTask.destroy(); };
    signal?.addEventListener('abort', handleAbort, { once: true });
    try {
        const document = await raceWithAbort(loadingTask.promise, signal);
        throwIfAborted(signal);
        const result = await raceWithAbort(operation(document), signal);
        throwIfAborted(signal);
        return result;
    } finally {
        signal?.removeEventListener('abort', handleAbort);
        await loadingTask.destroy();
    }
}

/** Paints one page onto a new canvas. A scale of 1 equals 72 DPI. */
export async function renderPage(page: PDFPageProxy, scale: number): Promise<HTMLCanvasElement> {
    const viewport = page.getViewport({ scale });
    const canvas = Object.assign(document.createElement('canvas'), {
        width: Math.max(1, Math.floor(viewport.width)),
        height: Math.max(1, Math.floor(viewport.height)),
    });
    await page.render({ canvas, viewport }).promise;
    return canvas;
}

export { getDocument };
export type {
    PDFDocumentLoadingTask,
    PDFDocumentProxy,
    PDFPageProxy,
} from 'pdfjs-dist';
