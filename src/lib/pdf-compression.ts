/**
 * Compression strategies. Each engine attempt runs in its own short-lived worker,
 * strictly one after another, so only one WASM heap exists at a time.
 */

import { readFileForWorker, runBinaryWorkerTask } from './binary-worker-task.ts';
import { isProcessingCancelled, throwIfAborted } from './cancellation.ts';
import type { CompressionWorkerOperation, RasterSettings } from './pdf-compression-worker-protocol.ts';

export type CompressionQuality = 'recommended' | 'extreme' | 'lossless';

interface EngineSpec {
  operation: CompressionWorkerOperation;
  label: string;
}

export const LOSSLESS_ENGINES: readonly EngineSpec[] = [
  { operation: 'mupdf-lossless', label: 'MuPDF' },
  { operation: 'pdf-lib-lossless', label: 'pdf-lib' },
  { operation: 'ghostscript-lossless', label: 'Ghostscript' },
  { operation: 'qpdf-lossless', label: 'QPDF' },
];
const GHOSTSCRIPT_EBOOK: EngineSpec = { operation: 'ghostscript-recommended', label: 'Ghostscript (150 DPI)' };
const GHOSTSCRIPT_SCREEN: EngineSpec = { operation: 'ghostscript-extreme', label: 'Ghostscript (72 DPI)' };
const MUPDF_RASTER: EngineSpec = { operation: 'mupdf-extreme', label: 'MuPDF (rasterized)' };

export type EngineAttempt = EngineSpec & ({ blob: Blob; error?: undefined } | { blob?: undefined; error: string });
export type SuccessfulAttempt = Extract<EngineAttempt, { blob: Blob }>;

export type CompressionStage =
  | { name: 'preparing' | 'ranking' | 'recommended' | 'extreme' | 'fallback' }
  | { name: 'engine'; engine: string; current: number; total: number };

export interface CompressionOptions {
  quality: CompressionQuality;
  /** Strength of the `extreme` mode from 1 (gentle) to 99 (tiny). */
  strength?: number;
  signal?: AbortSignal;
  onProgress?: (percent: number, stage: CompressionStage) => void;
  /** Called as soon as each lossless engine is done. */
  onAttempt?: (attempt: EngineAttempt) => void;
}

export interface CompressionResult {
  best: SuccessfulAttempt;
  /** Everything that was tried: smallest output first, failures last. */
  attempts: EngineAttempt[];
}

/** Positive when the file shrank, negative when it grew. */
export function getCompressionPercent(before: number, after: number): number {
  return before > 0 ? Math.round((1 - after / before) * 100) : 0;
}

const MINUTE = 60_000;
let lastRequestId = 0;

async function attempt(
  spec: EngineSpec,
  file: Blob,
  signal: AbortSignal | undefined,
  raster: RasterSettings = { dpi: 72, jpegQuality: 30 },
): Promise<EngineAttempt> {
  throwIfAborted(signal);
  try {
    const buffer = await readFileForWorker(file, signal);
    const output = await runBinaryWorkerTask({
      createWorker: () => new Worker(new URL('./pdf-compression.worker.ts', import.meta.url), { type: 'module' }),
      request: { id: ++lastRequestId, operation: spec.operation, buffer, raster },
      transfer: [buffer],
      signal,
      timeoutMs: spec.operation.endsWith('-lossless') ? 2 * MINUTE : 3 * MINUTE,
      timeoutMessage: `${spec.label} took too long and was stopped`,
      crashMessage: `${spec.label} stopped unexpectedly`,
    });
    return { ...spec, blob: new Blob([output], { type: 'application/pdf' }) };
  } catch (error) {
    // Cancelling ends the whole run; anything else only disqualifies this engine.
    if (isProcessingCancelled(error)) throw error;
    return { ...spec, error: (error instanceof Error && error.message) || 'Unknown error' };
  }
}

export function rankAttempts(attempts: EngineAttempt[]): EngineAttempt[] {
  const size = ({ blob }: EngineAttempt) => blob?.size ?? Number.MAX_SAFE_INTEGER;
  return [...attempts].sort((a, b) => size(a) - size(b));
}

async function tryLosslessEngines(file: File, options: CompressionOptions, from: number): Promise<EngineAttempt[]> {
  const total = LOSSLESS_ENGINES.length;
  const attempts: EngineAttempt[] = [];
  for (const [index, spec] of LOSSLESS_ENGINES.entries()) {
    const percent = from + ((95 - from) * index) / total;
    options.onProgress?.(percent, { name: 'engine', engine: spec.label, current: index + 1, total });
    const outcome = await attempt(spec, file, options.signal);
    attempts.push(outcome);
    options.onAttempt?.(outcome);
  }
  options.onProgress?.(95, { name: 'ranking' });
  return attempts;
}

const STRATEGIES: Record<CompressionQuality, (file: File, options: CompressionOptions) => Promise<EngineAttempt[]>> = {
  async lossless(file, options) {
    options.onProgress?.(5, { name: 'preparing' });
    return tryLosslessEngines(file, options, 10);
  },

  async recommended(file, options) {
    options.onProgress?.(10, { name: 'recommended' });
    const downsampled = await attempt(GHOSTSCRIPT_EBOOK, file, options.signal);
    if (downsampled.blob && downsampled.blob.size < file.size) return [downsampled];

    // Text-only and already optimised files often grow in Ghostscript, so clean up instead.
    options.onProgress?.(30, { name: 'fallback' });
    return [downsampled, ...await tryLosslessEngines(file, options, 30)];
  },

  async extreme(file, options) {
    options.onProgress?.(10, { name: 'extreme' });
    const downsampled = await attempt(GHOSTSCRIPT_SCREEN, file, options.signal);
    options.onProgress?.(50, { name: 'extreme' });
    const jpegQuality = Math.min(95, Math.max(10, 100 - (options.strength ?? 70)));
    const rasterized = await attempt(MUPDF_RASTER, file, options.signal, { dpi: 72, jpegQuality });
    return [downsampled, rasterized];
  },
};

export async function compressPdf(file: File, options: CompressionOptions): Promise<CompressionResult> {
  const attempts = rankAttempts(await STRATEGIES[options.quality](file, options));
  const [best] = attempts;
  if (!best.blob) {
    throw new Error(attempts.map(({ label, error }) => `${label}: ${error}`).join(' | '));
  }
  return { best, attempts };
}
