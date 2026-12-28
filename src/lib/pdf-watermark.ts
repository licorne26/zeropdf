/**
 * Text watermarks, on top of LibPDF.
 *
 * Text the built-in Helvetica can encode is written as real vector text. Everything else
 * (CJK, Arabic, emoji, …) is painted onto a canvas with the visitor's system fonts and
 * embedded once as a picture, so no font ever has to be downloaded.
 */

import { measureText, rgb, StandardFonts } from '@libpdf/core';
import { loadPdfDocument, pdfBlob, type PdfSource } from './pdf-document.ts';
import { watermarkCenters, type WatermarkPlacement } from './watermark-layout.ts';

export interface RgbColor {
  /** Channels from 0 to 1. */
  r: number;
  g: number;
  b: number;
}

export interface WatermarkOptions extends WatermarkPlacement {
  text: string;
  /** Points. */
  fontSize: number;
  /** 0 to 1. */
  opacity: number;
  /** Clockwise degrees. */
  rotation: number;
  color: RgbColor;
}

export const WATERMARK_FONT_STACK =
  "Helvetica, Arial, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji'";

/** Distance from the baseline to the optical middle of capital letters, per point of size. */
export const BASELINE_TO_MIDDLE = 0.36;

const FONT = StandardFonts.HelveticaBold;
const PICTURE_SCALE = 4;

/** Latin-1 without control characters is what Helvetica's built-in encoding covers. */
const isPlainLatin = (text: string) => /^[\u0020-\u007e\u00a0-\u00ff]*$/.test(text);

export const toCssColor = ({ r, g, b }: RgbColor) =>
  `rgb(${[r, g, b].map((channel) => Math.round(channel * 255)).join(' ')})`;

function createContext(fontSize: number): CanvasRenderingContext2D {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) throw new Error('This browser cannot draw the watermark');
  context.font = `bold ${fontSize}px ${WATERMARK_FONT_STACK}`;
  return context;
}

/** Size of the text in points, without rotation. */
export function measureWatermark(text: string, fontSize: number): { width: number; height: number } {
  const width = isPlainLatin(text)
    ? measureText(text, FONT, fontSize)
    : createContext(fontSize).measureText(text).width;
  return { width, height: fontSize };
}

/** Paints the text in the middle of a transparent PNG with room for ascenders and accents. */
async function paintText(text: string, fontSize: number, color: RgbColor) {
  const width = measureWatermark(text, fontSize).width + fontSize;
  const height = fontSize * 2;

  const context = createContext(fontSize);
  const { canvas } = context;
  canvas.width = Math.ceil(width * PICTURE_SCALE);
  canvas.height = Math.ceil(height * PICTURE_SCALE);
  // Resizing a canvas resets its context, so everything is set up afterwards.
  context.scale(PICTURE_SCALE, PICTURE_SCALE);
  context.font = `bold ${fontSize}px ${WATERMARK_FONT_STACK}`;
  context.textAlign = 'center';
  context.fillStyle = toCssColor(color);
  context.fillText(text, width / 2, height / 2 + fontSize * BASELINE_TO_MIDDLE);

  const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!png) throw new Error('This browser cannot draw the watermark');
  return { png: new Uint8Array(await png.arrayBuffer()), width, height };
}

/** Puts the watermark on every page. */
export async function addWatermark(source: PdfSource, options: WatermarkOptions): Promise<Blob> {
  const { fontSize, opacity, color } = options;
  const text = options.text.trim();
  if (!text) throw new Error('Enter a watermark text first');

  const document = await loadPdfDocument(source);
  const mark = measureWatermark(text, fontSize);
  const painted = isPlainLatin(text) ? null : await paintText(text, fontSize, color);
  const picture = painted && await document.embedPng(painted.png);

  for (const page of document.getPages()) {
    for (const center of watermarkCenters(page, mark, options)) {
      const origin = { x: center.x, y: page.height - center.y };
      // PDF angles run counter-clockwise.
      const rotate = { angle: -options.rotation, origin };

      if (picture) {
        const { width, height } = painted;
        page.drawImage(picture, {
          x: origin.x - width / 2, y: origin.y - height / 2, width, height, opacity, rotate,
        });
      } else {
        page.drawText(text, {
          x: origin.x - mark.width / 2,
          y: origin.y - fontSize * BASELINE_TO_MIDDLE,
          size: fontSize,
          font: FONT,
          color: rgb(color.r, color.g, color.b),
          opacity,
          rotate,
        });
      }
    }
  }

  return pdfBlob(await document.save());
}
