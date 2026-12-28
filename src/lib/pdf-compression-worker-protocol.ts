export type CompressionWorkerOperation =
  | 'mupdf-lossless'
  | 'mupdf-extreme'
  | 'pdf-lib-lossless'
  | 'qpdf-lossless'
  | 'ghostscript-lossless'
  | 'ghostscript-recommended'
  | 'ghostscript-extreme';

/** Only used by `mupdf-extreme`. */
export interface RasterSettings {
  dpi: number;
  /** JPEG quality from 1 to 100. */
  jpegQuality: number;
}

export interface CompressionWorkerRequest {
  id: number;
  operation: CompressionWorkerOperation;
  buffer: ArrayBuffer;
  raster: RasterSettings;
}
