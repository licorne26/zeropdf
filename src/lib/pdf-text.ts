/** Rebuilding readable text from positioned text fragments. */

import { throwIfAborted } from './cancellation.ts';
import type { OperationOptions } from './pdf-document.ts';
import { withPdfDocument, type PDFPageProxy } from './pdf-renderer.ts';

/**
 * Tolerance (in PDF points) for grouping text items into the same visual line.
 * Items within this Y-distance are considered to be on the same line.
 */
const SAME_LINE_Y_TOLERANCE = 5;

/**
 * Extract and reconstruct text from a single PDF page.
 *
 * Uses Y-coordinate clustering to recover line/paragraph structure:
 * - Items with Y positions within SAME_LINE_Y_TOLERANCE are grouped into one line.
 * - Within each line, items are ordered left-to-right and joined with intelligent spacing.
 * - Lines are joined with \n; larger vertical gaps between lines produce \n\n (paragraph breaks).
 */
async function extractPageText(page: PDFPageProxy): Promise<string> {
    const textContent = await page.getTextContent();

    // Collect items that have visible text strings, along with positional data
    const fragments: { str: string; x: number; y: number; height: number }[] = [];

    for (const item of textContent.items) {
        if (!('str' in item) || !item.str) continue;
        fragments.push({
            str: item.str,
            x: item.transform[4],
            y: item.transform[5],
            height: item.height,
        });
    }

    if (fragments.length === 0) return '';

    // Sort by Y descending (top-to-bottom in PDF space), then X ascending (left-to-right)
    fragments.sort((a, b) => {
        const yDiff = b.y - a.y;
        if (Math.abs(yDiff) > SAME_LINE_Y_TOLERANCE) return yDiff;
        return a.x - b.x;
    });

    // Compute median height for paragraph-break detection
    const heights = fragments.map(f => f.height).sort((a, b) => a - b);
    const medianHeight = heights[Math.floor(heights.length / 2)] || 12;

    // Cluster fragments into lines by Y proximity
    const lines: typeof fragments[] = [];
    for (const frag of fragments) {
        let placed = false;
        for (const line of lines) {
            if (Math.abs(frag.y - line[0].y) < SAME_LINE_Y_TOLERANCE) {
                line.push(frag);
                placed = true;
                break;
            }
        }
        if (!placed) {
            lines.push([frag]);
        }
    }

    // Sort line groups top-to-bottom
    lines.sort((a, b) => b[0].y - a[0].y);

    // Build text with line and paragraph breaks
    const paragraphGap = medianHeight * 2;
    const lineOutputs: string[] = [];
    let prevLineY: number | null = null;

    for (const line of lines) {
        // Sort items within the line left-to-right
        line.sort((a, b) => a.x - b.x);

        let lineStr = '';
        let prevEndX: number | null = null;
        for (const frag of line) {
            if (prevEndX !== null) {
                const gap = frag.x - prevEndX;
                // Insert a space when the gap exceeds ~25% of the glyph height
                lineStr += gap > frag.height * 0.25 ? ' ' : '';
            }
            lineStr += frag.str;
            // Approximate where this fragment ends on the X axis
            prevEndX = frag.x + frag.str.length * frag.height * 0.6;
        }

        // Insert paragraph break on large vertical gap
        if (prevLineY !== null) {
            const verticalGap = prevLineY - line[0].y;
            if (verticalGap > paragraphGap) {
                lineOutputs.push(''); // blank line between paragraphs
            }
        }

        lineOutputs.push(lineStr);
        prevLineY = line[0].y;
    }

    return lineOutputs.join('\n');
}

export interface TextExtractionOptions extends Omit<OperationOptions, 'onProgress'> {
    /** Called before each page. */
    onPage?: (current: number, total: number) => void;
}

/** Text of every page that has any, with a visible marker between pages. */
export async function extractText(file: File, { onPage, signal }: TextExtractionOptions = {}): Promise<string> {
    return withPdfDocument(await file.arrayBuffer(), async (pdf) => {
        const texts: string[] = [];
        for (let number = 1; number <= pdf.numPages; number += 1) {
            throwIfAborted(signal);
            onPage?.(number, pdf.numPages);
            texts.push(await extractPageText(await pdf.getPage(number)));
        }
        return texts.filter((text) => text.trim()).join('\n\n--- Page Break ---\n\n');
    }, signal);
}
