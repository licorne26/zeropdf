import assert from 'node:assert/strict';
import test from 'node:test';
import { allPages, formatPageRange, parsePageRange } from '../src/lib/page-ranges.ts';

test('page ranges are sorted, unique and tolerant of spacing', () => {
  assert.deepEqual(parsePageRange(' 5, 1 - 3,2,, ', 6), [1, 2, 3, 5]);
  assert.deepEqual(allPages(3), [1, 2, 3]);
});

test('page ranges outside the document or without meaning are rejected', () => {
  for (const text of ['', ' , ', '0', '7', '3-9', '4-2', 'a', '1-', '1-2-3', '1.5', '-1']) {
    assert.equal(parsePageRange(text, 6), null, `"${text}" should be rejected`);
  }
});

test('formatting a selection is the inverse of parsing it', () => {
  assert.equal(formatPageRange([1, 2, 3, 5, 7, 8]), '1-3,5,7-8');
  assert.equal(formatPageRange([]), '');
  assert.deepEqual(parsePageRange(formatPageRange([2, 4, 5]), 9), [2, 4, 5]);
});
