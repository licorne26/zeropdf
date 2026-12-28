/** Exporting PDF pages as pictures. */

import { throwIfAborted } from './cancellation.ts';
import type { OperationOptions } from './pdf-document.ts';
import { renderPage, withPdfDocument } from './pdf-renderer.ts';
import { renamePdf, type NamedBlob } from './shared.ts';

export interface ImageExportOptions extends Omit<OperationOptions, 'onProgress'> {
  type: 'image/jpeg' | 'image/png';
  dpi: number;
  /** JPEG quality from 0 to 1; ignored for PNG. */
  quality: number;
  onPage?: (done: number, total: number) => void;
}

export async function exportPagesAsImages(file: File, options: ImageExportOptions): Promise<NamedBlob[]> {
  const { type, dpi, quality, signal, onPage } = options;
  const extension = type === 'image/png' ? 'png' : 'jpg';

  return withPdfDocument(await file.arrayBuffer(), async (pdf) => {
    const images: NamedBlob[] = [];
    while (images.length < pdf.numPages) {
      throwIfAborted(signal);
      const number = images.length + 1;
      const canvas = await renderPage(await pdf.getPage(number), dpi / 72);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
      // Browsers return null when a page is too large to encode at this resolution.
      if (!blob) throw new Error(`Page ${number} is too large to export at ${dpi} DPI`);
      images.push({ fileName: renamePdf(file.name, `_page_${number}.${extension}`), blob });
      onPage?.(number, pdf.numPages);
    }
    return images;
  }, signal);
}
