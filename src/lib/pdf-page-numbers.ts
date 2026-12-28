/** Stamping page numbers onto a PDF with pdf-lib. */

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { PdfSource } from './pdf-document.ts';

export type VerticalEdge = 'top' | 'bottom';
export type HorizontalAlign = 'left' | 'center' | 'right';
export type NumberPosition = `${VerticalEdge}-${HorizontalAlign}`;
export type NumberFormat = 'numeric' | 'roman' | 'page-of';

export interface PageNumberOptions {
    position: NumberPosition;
    format: NumberFormat;
    /** Text size in points. */
    fontSize: number;
    /** Number printed on the first page. */
    startFrom: number;
    /** Distance from the page edges in points. */
    margin: number;
}

const ROMAN_NUMERALS: readonly (readonly [string, number])[] = Object.entries({
    m: 1000, cm: 900, d: 500, cd: 400, c: 100, xc: 90, l: 50, xl: 40, x: 10, ix: 9, v: 5, iv: 4, i: 1,
});

export function toRoman(value: number): string {
    // The Romans had no zero; printing "0" beats printing nothing.
    if (value < 1) return String(value);
    let rest = value;
    return ROMAN_NUMERALS.reduce((text, [numeral, worth]) => {
        const times = Math.floor(rest / worth);
        rest -= times * worth;
        return text + numeral.repeat(times);
    }, '');
}

const LABELS: Record<NumberFormat, (current: number, last: number) => string> = {
    numeric: (current) => `${current}`,
    roman: toRoman,
    'page-of': (current, last) => `Page ${current} of ${last}`,
};

/** Share of the free horizontal space that goes to the left of the text. */
const LEFT_SHARE: Record<HorizontalAlign, number> = { left: 0, center: 0.5, right: 1 };

export async function addPageNumbers(source: PdfSource, options: PageNumberOptions): Promise<Blob> {
    const { format, fontSize, startFrom, margin } = options;
    const [edge, align] = options.position.split('-') as [VerticalEdge, HorizontalAlign];

    const input = source instanceof Blob ? await source.arrayBuffer() : source;
    const document = await PDFDocument.load(input);
    const font = await document.embedFont(StandardFonts.Helvetica);
    const pages = document.getPages();
    const last = startFrom + pages.length - 1;

    pages.forEach((page, index) => {
        const text = LABELS[format](startFrom + index, last);
        const freeWidth = page.getWidth() - 2 * margin - font.widthOfTextAtSize(text, fontSize);
        page.drawText(text, {
            x: margin + freeWidth * LEFT_SHARE[align],
            y: edge === 'bottom' ? margin : page.getHeight() - margin - fontSize,
            size: fontSize,
            font,
            color: rgb(0.3, 0.3, 0.3),
        });
    });

    return new Blob([new Uint8Array(await document.save())], { type: 'application/pdf' });
}
