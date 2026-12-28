import type { BinaryWorkerResponse } from './binary-worker-task.ts';
import { ENGINES } from './pdf-compression-engines.ts';
import type { CompressionWorkerRequest } from './pdf-compression-worker-protocol.ts';

declare const self: {
  onmessage: ((event: MessageEvent<CompressionWorkerRequest>) => void) | null;
  postMessage: (message: BinaryWorkerResponse, transfer?: Transferable[]) => void;
};

self.onmessage = async ({ data: { id, operation, buffer, raster } }) => {
  try {
    const output = await ENGINES[operation](new Uint8Array(buffer), raster);
    // Engines may return a view into a larger heap, so transfer a tight copy.
    const result = new Uint8Array(output).buffer;
    self.postMessage({ id, ok: true, buffer: result }, [result]);
  } catch (error) {
    self.postMessage({ id, ok: false, error: error instanceof Error ? error.message : String(error) });
  }
};
