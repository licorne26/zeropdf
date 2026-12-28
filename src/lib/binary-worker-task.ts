import { ProcessingCancelledError, raceWithAbort } from './cancellation.ts';

export interface BinaryWorkerSuccess {
  id: number;
  ok: true;
  buffer: ArrayBuffer;
}

export interface BinaryWorkerFailure {
  id: number;
  ok: false;
  error: string;
}

export type BinaryWorkerResponse = BinaryWorkerSuccess | BinaryWorkerFailure;

interface WorkerLike {
  onmessage: ((event: MessageEvent<BinaryWorkerResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(message: unknown, transfer: Transferable[]): void;
  terminate(): void;
}

export interface BinaryWorkerTaskOptions<TRequest extends { id: number }> {
  createWorker: () => WorkerLike;
  request: TRequest;
  transfer: Transferable[];
  signal?: AbortSignal;
  timeoutMs: number;
  timeoutMessage: string;
  crashMessage: string;
}

export async function readFileForWorker(file: Blob, signal?: AbortSignal): Promise<ArrayBuffer> {
  return raceWithAbort(file.arrayBuffer(), signal);
}

export function runBinaryWorkerTask<TRequest extends { id: number }>(
  options: BinaryWorkerTaskOptions<TRequest>,
): Promise<ArrayBuffer> {
  if (options.signal?.aborted) return Promise.reject(new ProcessingCancelledError());

  return new Promise<ArrayBuffer>((resolve, reject) => {
    const worker = options.createWorker();
    let settled = false;

    const cleanup = () => {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener('abort', handleAbort);
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
    };

    const settle = (callback: () => void) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback();
    };

    const handleAbort = () => settle(() => reject(new ProcessingCancelledError()));
    const timeoutId = setTimeout(
      () => settle(() => reject(new Error(options.timeoutMessage))),
      options.timeoutMs,
    );

    worker.onmessage = (event) => {
      const response = event.data;
      if (response.id !== options.request.id) return;
      if (response.ok) {
        settle(() => resolve(response.buffer));
      } else {
        settle(() => reject(new Error(response.error)));
      }
    };
    worker.onerror = (event) => {
      settle(() => reject(new Error(event.message || options.crashMessage)));
    };
    options.signal?.addEventListener('abort', handleAbort, { once: true });
    if (options.signal?.aborted) {
      handleAbort();
      return;
    }

    try {
      worker.postMessage(options.request, options.transfer);
    } catch (error) {
      settle(() => reject(error instanceof Error ? error : new Error(String(error))));
    }
  });
}
