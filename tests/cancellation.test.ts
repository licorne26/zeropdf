import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isProcessingCancelled,
  ProcessingCancelledError,
  raceWithAbort,
  throwIfAborted,
} from '../src/lib/cancellation.ts';

test('throwIfAborted only throws for an aborted signal', () => {
  const active = new AbortController();
  assert.doesNotThrow(() => throwIfAborted(active.signal));

  active.abort();
  assert.throws(() => throwIfAborted(active.signal), ProcessingCancelledError);
});

test('raceWithAbort resolves normal work and rejects cancelled work', async () => {
  assert.equal(await raceWithAbort(Promise.resolve('done')), 'done');

  const controller = new AbortController();
  const pending = raceWithAbort(new Promise<string>(() => undefined), controller.signal);
  controller.abort();

  await assert.rejects(pending, ProcessingCancelledError);
});

test('isProcessingCancelled recognizes app and DOM abort errors', () => {
  assert.equal(isProcessingCancelled(new ProcessingCancelledError()), true);
  assert.equal(isProcessingCancelled(new DOMException('Aborted', 'AbortError')), true);
  assert.equal(isProcessingCancelled(new Error('Other error')), false);
});
