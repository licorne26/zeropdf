/**
 * PDF Page Image Hook
 *
 * Renders a single page of a PDF file to a JPEG data URL using pdfjs-dist.
 * Handles loading, error, and cancellation states.  Worker initialisation
 * is a module-level side-effect so importing this hook automatically
 * configures the pdfjs worker — no duplicate setup needed in page files.
 *
 * @module usePdfPageImage
 */

import { useState, useEffect, useRef } from 'react';
import { getDocument, type PDFDocumentLoadingTask, type PDFDocumentProxy } from '../lib/pdf-renderer';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface UsePdfPageImageOptions {
    /** PDF file to render.  Pass `null` to reset. */
    file: File | null;
    /** 1-based page number.  Default: 1. */
    pageNumber?: number;
    /** Render scale factor.  Default: 1.5. */
    scale?: number;
}

/** Immutable snapshot of the hook's render state. */
export interface PageImageState {
    /** JPEG data URL of the rendered page, or `null` while loading / on error. */
    dataUrl: string | null;
    /** `true` while the page is being rendered. */
    isLoading: boolean;
    /** User-facing error message, or `null` on success. */
    error: string | null;
    /** Rendered image width in CSS pixels (at the given `scale`). */
    imgWidth: number | null;
    /** Rendered image height in CSS pixels (at the given `scale`). */
    imgHeight: number | null;
    /** PDF-native page width in points (scale = 1). */
    pdfWidth: number | null;
    /** PDF-native page height in points (scale = 1). */
    pdfHeight: number | null;
}

/** Alias for backward-compatible destructuring by callers. */
export type PageImageResult = PageImageState;

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/** Initial / reset state (allocated once, reused). */
const INITIAL_STATE: PageImageState = {
    dataUrl: null,
    isLoading: false,
    error: null,
    imgWidth: null,
    imgHeight: null,
    pdfWidth: null,
    pdfHeight: null,
};

/**
 * Renders a single PDF page to a JPEG data URL with proper lifecycle
 * management.  Uses a generation counter (not a `cancelled` boolean) to
 * avoid races when the input file or parameters change rapidly.
 */
export function usePdfPageImage({
    file,
    pageNumber = 1,
    scale = 1.5,
}: UsePdfPageImageOptions): PageImageResult {
    /**
     * All state in a single object so every transition is a single
     * `setState` call — no cascading re-render risk.
     */
    const [state, setState] = useState<PageImageState>(INITIAL_STATE);

    /**
     * Generation counter incremented on every effect run so async
     * continuations from a stale render never overwrite fresh state.
     */
    const generationRef = useRef(0);

    useEffect(() => {
        // ---- reset on null file -----------------------------------------
        if (!file) {
            setState(INITIAL_STATE);
            return;
        }

        // ---- start new generation ---------------------------------------
        generationRef.current += 1;
        const gen = generationRef.current;
        let loadingTask: PDFDocumentLoadingTask | null = null;
        let pdfDocument: PDFDocumentProxy | null = null;

        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        (async () => {
            try {
                const bytes = new Uint8Array(await file.arrayBuffer());
                if (generationRef.current !== gen) return;

                loadingTask = getDocument({ data: bytes });
                pdfDocument = await loadingTask.promise;
                if (generationRef.current !== gen) return;

                const page = await pdfDocument.getPage(pageNumber);
                if (generationRef.current !== gen) return;

                // Rendered viewport at the requested scale.
                const vp = page.getViewport({ scale });
                // Raw viewport for PDF-native dimensions (needed by callers
                // that map PDF-point coordinates to CSS pixels on the image).
                const rawVp = page.getViewport({ scale: 1 });

                const canvas = document.createElement('canvas');
                canvas.width = Math.floor(vp.width);
                canvas.height = Math.floor(vp.height);

                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    // Extremely rare — only happens in resource-exhausted
                    // browsers or if canvas is tainted.  Treat as fatal.
                    if (generationRef.current !== gen) return;
                    setState((prev) => ({
                        ...prev,
                        isLoading: false,
                        error: 'Could not initialise canvas for PDF preview.',
                    }));
                    return;
                }

                await page
                    .render({ canvas, canvasContext: ctx, viewport: vp })
                    .promise;
                if (generationRef.current !== gen) return;

                setState({
                    dataUrl: canvas.toDataURL('image/jpeg', 0.85),
                    imgWidth: vp.width,
                    imgHeight: vp.height,
                    pdfWidth: rawVp.width,
                    pdfHeight: rawVp.height,
                    isLoading: false,
                    error: null,
                });
            } catch (err) {
                if (generationRef.current !== gen) return;
                setState((prev) => ({
                    ...prev,
                    isLoading: false,
                    error:
                        err instanceof Error
                            ? err.message
                            : 'Failed to render PDF preview.',
                }));
            }
        })();

        // ---- cleanup ----------------------------------------------------
        return () => {
            // Invalidate this generation so any in-flight async continuation
            // bails out when it next checks `generationRef.current !== gen`.
            generationRef.current += 1;
            void loadingTask?.destroy();
            void pdfDocument?.cleanup();
        };
    }, [file, pageNumber, scale]);

    return state;
}
