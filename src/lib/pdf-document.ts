/**
 * Minimal document-core boundary for LibPDF-backed operations.
 *
 * UI-facing helpers should exchange browser-native File/Blob values, while
 * document operations work on Uint8Array. This keeps third-party PDF APIs out
 * of page components and gives later migration slices one place to normalize
 * document-loading errors.
 */

import { PDF } from "@libpdf/core";

export type PdfSource = File | Blob | ArrayBuffer | Uint8Array;

export async function loadPdfDocument(
  source: PdfSource,
): Promise<PDF> {
  const bytes = source instanceof Uint8Array
    ? source
    : source instanceof ArrayBuffer
      ? new Uint8Array(source)
      : new Uint8Array(await source.arrayBuffer());
  return PDF.load(bytes);
}

export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function getPdfPageCount(source: PdfSource): Promise<number> {
  return (await loadPdfDocument(source)).getPages().length;
}

/** Builds a new document from the given 1-based pages, in the given order. */
export async function pickPages(source: PDF, pages: number[]): Promise<PDF> {
  const target = PDF.create();
  await target.copyPagesFrom(source, pages.map((page) => page - 1));
  return target;
}

export interface OperationOptions {
  /** Receives completion as a percentage from 0 to 100. */
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}
