import assert from 'node:assert/strict';
import test from 'node:test';
import { getCompressionPercent } from '../src/lib/pdf-compression.ts';

test('getCompressionPercent calculates correct reduction percentage', () => {
  assert.equal(getCompressionPercent(1000, 500), 50);
  assert.equal(getCompressionPercent(1000, 250), 75);
  assert.equal(getCompressionPercent(1000, 1000), 0);
  assert.equal(getCompressionPercent(1000, 1200), -20);
  assert.equal(getCompressionPercent(0, 500), 0);
});
