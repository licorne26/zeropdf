export class ProcessingCancelledError extends Error {
    constructor() {
        super('Processing cancelled');
        this.name = 'ProcessingCancelledError';
    }
}

export function throwIfAborted(signal?: AbortSignal): void {
    if (signal?.aborted) throw new ProcessingCancelledError();
}

export function isProcessingCancelled(error: unknown): boolean {
    return error instanceof ProcessingCancelledError
        || (error instanceof DOMException && error.name === 'AbortError');
}

export function raceWithAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!signal) return promise;
    throwIfAborted(signal);

    return new Promise<T>((resolve, reject) => {
        const handleAbort = () => reject(new ProcessingCancelledError());
        signal.addEventListener('abort', handleAbort, { once: true });
        promise.then(resolve, reject).finally(() => {
            signal.removeEventListener('abort', handleAbort);
        });
    });
}
