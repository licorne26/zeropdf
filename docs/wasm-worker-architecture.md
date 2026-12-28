# WASM worker architecture

ZeroPDF runs each heavyweight compression or security operation in a dedicated,
short-lived module Worker. The main thread owns orchestration and UI state; the
Worker owns the engine instance and all CPU-intensive document processing.

## Lifecycle

1. The main thread reads the selected file and transfers its `ArrayBuffer` to a
   new Worker. Transfer avoids copying the PDF bytes.
2. The Worker creates the engine and performs exactly one operation.
3. The output `ArrayBuffer` is transferred back to the main thread.
4. The main thread terminates the Worker after success, engine failure, crash,
   timeout, or user cancellation.

Because cancellation calls `Worker.terminate()`, active MuPDF, QPDF, Ghostscript,
and security operations stop immediately instead of merely suppressing their
result. A subsequent attempt always starts with a clean engine and WASM heap.

## Boundaries

- `binary-worker-task.ts` owns the shared lifecycle, timeout, transfer, and
  `AbortSignal` behavior.
- `pdf-compression.ts` holds the strategies (recommended, extreme, lossless) on
  the main thread and starts one Worker per engine attempt.
- `pdf-compression.worker.ts` runs one operation from
  `pdf-compression-engines.ts`, which contains every engine.
- `pdf-compression-worker-protocol.ts` contains the structured-clone-safe
  compression request contract.
- `pdf-security.ts` uses the same worker lifecycle for protect and unlock jobs.

PDF.js brings its own Worker. Its loading task is
destroyed on cancellation through `pdf-renderer.ts`, so it does not use the
binary document-worker protocol.

## Operational constraints

- Compression engines run sequentially to cap peak memory use. Each engine gets
  a fresh Worker, so its WASM heap is released before the next engine starts.
- Large compression jobs have two- or three-minute safety timeouts. The UI
  remains cancellable during that window.
- Worker-facing messages contain only serializable data. React state, callbacks,
  `Blob` URLs, and translation functions stay on the main thread.
- Engine implementations must never import UI modules. New engines should be
  added to the protocol, `ENGINES`, and a strategy together.

## Regression coverage

`tests/binary-worker-task.test.ts` verifies that workers are terminated after
success, cancellation, and timeout. The normal TypeScript and production Vite
build gates verify both module-worker entry points and their dependency graphs.
