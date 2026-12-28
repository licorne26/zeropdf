import assert from 'node:assert/strict';
import test from 'node:test';
import { ProcessingCancelledError } from '../src/lib/cancellation.ts';
import { runBinaryWorkerTask, type BinaryWorkerResponse } from '../src/lib/binary-worker-task.ts';

class FakeWorker {
  onmessage: ((event: MessageEvent<BinaryWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  terminated = 0;
  postedMessage: unknown;

  postMessage(message: unknown): void {
    this.postedMessage = message;
  }

  terminate(): void {
    this.terminated += 1;
  }

  succeed(id: number, buffer: ArrayBuffer): void {
    this.onmessage?.(new MessageEvent('message', { data: { id, ok: true, buffer } }));
  }

  fail(id: number, error: string): void {
    this.onmessage?.(new MessageEvent('message', { data: { id, ok: false, error } }));
  }
}

function task(worker: FakeWorker, signal?: AbortSignal, timeoutMs = 1_000) {
  const buffer = new ArrayBuffer(4);
  return runBinaryWorkerTask({
    createWorker: () => worker,
    request: { id: 7, buffer },
    transfer: [buffer],
    signal,
    timeoutMs,
    timeoutMessage: 'worker timed out',
    crashMessage: 'worker crashed',
  });
}

test('binary worker tasks terminate their worker after success', async () => {
  const worker = new FakeWorker();
  const pending = task(worker);
  const result = new ArrayBuffer(8);

  worker.succeed(7, result);

  assert.equal(await pending, result);
  assert.equal(worker.terminated, 1);
});

test('binary worker tasks terminate immediately when cancelled', async () => {
  const worker = new FakeWorker();
  const controller = new AbortController();
  const pending = task(worker, controller.signal);

  controller.abort();

  await assert.rejects(pending, ProcessingCancelledError);
  assert.equal(worker.terminated, 1);
});

test('binary worker tasks terminate after an engine failure', async () => {
  const worker = new FakeWorker();
  const pending = task(worker);

  worker.fail(7, 'engine failed');

  await assert.rejects(pending, /engine failed/);
  assert.equal(worker.terminated, 1);
});

test('binary worker tasks terminate after timeout', async () => {
  const worker = new FakeWorker();
  const pending = task(worker, undefined, 5);

  await assert.rejects(pending, /worker timed out/);
  assert.equal(worker.terminated, 1);
});
