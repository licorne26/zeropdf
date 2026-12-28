import type { PDFDocumentLoadingTask, PDFDocumentProxy } from '../lib/pdf-renderer';
/**
 * PDF Thumbnail Generation Hook
 *
 * Renders requested 1-based pages of a PDF file to JPEG data URLs using pdfjs-dist.
 * Designed for reuse across preview components (Extract, Split, Remove, Organize, Alternate Mix).
 *
 * Lifecycle management:
 * - Worker and pdfjs loaded dynamically on demand; safe for Node.js test imports.
 * - Single PDF.js load per effect run.
 * - Enforces hard 24-page preview cap.
 * - Uses a generation guard ref to avoid race conditions and stale state updates on rapid file/range changes.
 * - Destroys loading task and document in effect cleanup.
 * - Per-page error isolation via failedPages set.
 *
 * @module usePdfThumbnails
 */

import { useState, useEffect, useRef } from 'react';

// ---------------------------------------------------------------------------
// Pure helper: limitPreviewPages
// ---------------------------------------------------------------------------

export const MAX_PREVIEW_PAGES = 24;

export interface PreviewPageSelection {
    /** The subset of page numbers to render as preview thumbnails (capped at max) */
    previewPages: number[];
    /** Total count of all valid requested pages */
    totalSelectedCount: number;
    /** Whether the selection exceeds the preview limit */
    isCapped: boolean;
    /** Number of selected pages exceeding the preview limit */
    hiddenCount: number;
}

/**
 * Given an array of 1-based page numbers, computes the subset of pages to preview,
 * capping at `max` (default: 24) without mutating or dropping the full selection.
 *
 * @param pageNumbers - Array of 1-based page numbers
 * @param max - Maximum number of pages to preview (default: 24)
 * @returns PreviewPageSelection descriptor
 */
export function limitPreviewPages(
    pageNumbers: number[],
    max: number = MAX_PREVIEW_PAGES,
): PreviewPageSelection {
    const totalSelectedCount = pageNumbers.length;
    const isCapped = totalSelectedCount > max;
    const previewPages = isCapped ? pageNumbers.slice(0, max) : pageNumbers;
    const hiddenCount = Math.max(0, totalSelectedCount - max);

    return {
        previewPages,
        totalSelectedCount,
        isCapped,
        hiddenCount,
    };
}

// ---------------------------------------------------------------------------
// Dynamic PDF.js loader (browser runtime only)
// ---------------------------------------------------------------------------

let pdfjsPromise: Promise<typeof import('../lib/pdf-renderer')> | null = null;

async function getPdfJs() {
    if (!pdfjsPromise) {
        pdfjsPromise = import('../lib/pdf-renderer');
    }
    return pdfjsPromise;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UsePdfThumbnailsOptions {
    /** Source PDF file to render. Pass null to reset. */
    file: File | null;
    /** 1-based page numbers to render */
    pageNumbers: number[];
    /** Target thumbnail height in CSS pixels. Default: 140. */
    targetHeight?: number;
    /** Maximum number of thumbnails to render. Default: 24. */
    maxPreview?: number;
}

export interface PdfThumbnailsResult {
    /** Map of 1-based page number to JPEG data URL */
    thumbnails: Record<number, string>;
    /** True while rendering requested pages */
    isLoading: boolean;
    /** Set of 1-based page numbers that failed individual page rendering */
    failedPages: Set<number>;
    /** Global document-level loading error, or null */
    error: string | null;
}

const INITIAL_STATE: PdfThumbnailsResult = {
    thumbnails: {},
    isLoading: false,
    failedPages: new Set<number>(),
    error: null,
};

// ---------------------------------------------------------------------------
// Hook: usePdfThumbnails
// ---------------------------------------------------------------------------

export function usePdfThumbnails({
    file,
    pageNumbers,
    targetHeight = 140,
    maxPreview = MAX_PREVIEW_PAGES,
}: UsePdfThumbnailsOptions): PdfThumbnailsResult {
    const [state, setState] = useState<PdfThumbnailsResult>(INITIAL_STATE);
    const generationRef = useRef(0);

    // Enforce hard cap on pages to render
    const pagesKey = limitPreviewPages(pageNumbers, maxPreview).previewPages.join(',');

    useEffect(() => {
        // Reset when no file or no requested pages
        if (!file || !pagesKey) {
            setState(INITIAL_STATE);
            return;
        }

        generationRef.current += 1;
        const currentGen = generationRef.current;

        setState({
            thumbnails: {},
            isLoading: true,
            failedPages: new Set<number>(),
            error: null,
        });

        let activeLoadingTask: PDFDocumentLoadingTask | null = null;
        let activeDoc: PDFDocumentProxy | null = null;

        (async () => {
            try {
                const pdfjs = await getPdfJs();
                if (generationRef.current !== currentGen) return;

                const arrayBuffer = await file.arrayBuffer();
                if (generationRef.current !== currentGen) return;

                const fileBytes = new Uint8Array(arrayBuffer);
                activeLoadingTask = pdfjs.getDocument({ data: fileBytes });
                activeDoc = await activeLoadingTask.promise;

                if (generationRef.current !== currentGen) return;

                const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
                const previewPages = pagesKey.split(',').map(Number);

                for (const pageNum of previewPages) {
                    if (generationRef.current !== currentGen) break;

                    try {
                        const page = await activeDoc.getPage(pageNum);
                        if (generationRef.current !== currentGen) break;

                        const baseVp = page.getViewport({ scale: 1 });
                        const scale = targetHeight / (baseVp.height || 1);
                        const vp = page.getViewport({ scale });

                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.floor(vp.width * dpr));
                        canvas.height = Math.max(1, Math.floor(vp.height * dpr));

                        const ctx = canvas.getContext('2d');
                        if (!ctx) {
                            if (generationRef.current === currentGen) {
                                setState(prev => ({
                                    ...prev,
                                    failedPages: new Set(prev.failedPages).add(pageNum),
                                }));
                            }
                            continue;
                        }

                        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                        await page.render({
                            canvas,
                            canvasContext: ctx,
                            viewport: vp,
                        }).promise;

                        if (generationRef.current !== currentGen) break;

                        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

                        setState(prev => ({
                            ...prev,
                            thumbnails: {
                                ...prev.thumbnails,
                                [pageNum]: dataUrl,
                            },
                        }));
                    } catch {
                        if (generationRef.current === currentGen) {
                            setState(prev => ({
                                ...prev,
                                failedPages: new Set(prev.failedPages).add(pageNum),
                            }));
                        }
                    }
                }

                if (generationRef.current === currentGen) {
                    setState(prev => ({
                        ...prev,
                        isLoading: false,
                    }));
                }
            } catch (err) {
                if (generationRef.current === currentGen) {
                    setState(prev => ({
                        ...prev,
                        isLoading: false,
                        error: err instanceof Error ? err.message : 'Failed to load PDF for preview',
                    }));
                }
            }
        })();

        return () => {
            generationRef.current += 1;
            try {
                void activeLoadingTask?.destroy();
            } catch {
                // Ignore destruction error during cleanup
            }
            try {
                void activeDoc?.cleanup();
            } catch {
                // Ignore destruction error during cleanup
            }
        };
    }, [file, pagesKey, targetHeight]);

    return state;
}
