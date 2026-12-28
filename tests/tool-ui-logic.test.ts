import assert from 'node:assert/strict';
import test from 'node:test';
import { sortFiles } from '../src/lib/file-intake.ts';
import { moveItem } from '../src/lib/reorder.ts';
import { formatBytes, renamePdf } from '../src/lib/shared.ts';
import { heightPerWidth, moveBox, resizeBox } from '../src/lib/signature-box.ts';
import { watermarkCenters } from '../src/lib/watermark-layout.ts';

test('files are accepted by kind and size', () => {
  const huge = Object.defineProperty(new File([], 'huge.pdf'), 'size', { value: 101 * 1024 * 1024 });
  const { accepted, rejected } = sortFiles([new File([], 'A.PDF'), new File([], 'b.txt'), huge], 'pdf');
  assert.deepEqual(accepted.map(({ name }) => name), ['A.PDF']);
  assert.deepEqual(rejected, [{ name: 'b.txt', reason: 'type' }, { name: 'huge.pdf', reason: 'size' }]);
  assert.equal(sortFiles([new File([], 'x', { type: 'image/png' })], 'image').accepted.length, 1);
});

test('moving list items leaves the original alone and ignores impossible moves', () => {
  const items = ['a', 'b', 'c'];
  assert.deepEqual(moveItem(items, 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(moveItem(items, 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(moveItem(items, 2, 3), items);
  assert.deepEqual(moveItem(items, 0, -1), items);
});

test('sizes and output names are readable', () => {
  assert.deepEqual([0, 1023, 1536, 1048576].map(formatBytes), ['0 B', '1023 B', '1.5 KB', '1 MB']);
  assert.equal(renamePdf('a.b.PDF', '_rotated.pdf'), 'a.b_rotated.pdf');
});

test('a signature cannot leave the page and keeps its opposite corner while resizing', () => {
  const ratio = heightPerWidth({ width: 200, height: 100 }, { width: 100, height: 100 });
  assert.equal(ratio, 0.5);
  const box = { x: 40, y: 40, width: 20 };

  assert.deepEqual(moveBox(box, { x: 95, y: -5 }, ratio), { x: 80, y: 0, width: 20 });
  assert.deepEqual(resizeBox(box, 'bottom-right', 80, ratio), { x: 40, y: 40, width: 40 });
  assert.deepEqual(resizeBox(box, 'top-left', 20, ratio), { x: 20, y: 30, width: 40 });
  assert.deepEqual(resizeBox(box, 'bottom-right', 500, ratio), { x: 40, y: 40, width: 60 });
  assert.equal(resizeBox(box, 'top-right', 0, ratio).width, 5);
});

test('watermarks are centred, or tiled without gaps for any offset', () => {
  const page = { width: 600, height: 800 };
  const mark = { width: 200, height: 40 };
  assert.deepEqual(watermarkCenters(page, mark, { position: 'center' }), [{ x: 300, y: 400 }]);

  for (const offset of [-500, 0, 37, 500]) {
    const centers = watermarkCenters(page, mark, { position: 'tiled', tileOffsetX: offset, tileOffsetY: offset });
    const xs = [...new Set(centers.map(({ x }) => x))];
    const step = xs[1] - xs[0];
    const reach = Math.hypot(mark.width, mark.height) / 2;
    assert.equal(step, mark.width + 100);
    // One more column on either side would lie completely outside the page.
    assert.ok(Math.min(...xs) - step < -reach, `offset ${offset} leaves a gap on the left`);
    assert.ok(Math.max(...xs) + step > page.width + reach, `offset ${offset} leaves a gap on the right`);
  }
});
