import assert from "node:assert/strict";
import test from "node:test";
import {
  limitPreviewPages,
  MAX_PREVIEW_PAGES,
} from "../src/hooks/usePdfThumbnails.ts";

test("limitPreviewPages: empty selection returns empty preview", () => {
  const result = limitPreviewPages([]);
  assert.deepEqual(result.previewPages, []);
  assert.equal(result.totalSelectedCount, 0);
  assert.equal(result.isCapped, false);
  assert.equal(result.hiddenCount, 0);
});

test("limitPreviewPages: selection under limit is not capped", () => {
  const pages = [1, 3, 5, 7];
  const result = limitPreviewPages(pages);
  assert.deepEqual(result.previewPages, [1, 3, 5, 7]);
  assert.equal(result.totalSelectedCount, 4);
  assert.equal(result.isCapped, false);
  assert.equal(result.hiddenCount, 0);
});

test("limitPreviewPages: selection exactly at MAX_PREVIEW_PAGES is not capped", () => {
  const pages = Array.from({ length: MAX_PREVIEW_PAGES }, (_, i) => i + 1);
  const result = limitPreviewPages(pages);
  assert.equal(result.previewPages.length, MAX_PREVIEW_PAGES);
  assert.equal(result.totalSelectedCount, MAX_PREVIEW_PAGES);
  assert.equal(result.isCapped, false);
  assert.equal(result.hiddenCount, 0);
});

test("limitPreviewPages: selection over limit caps at 24 and records hidden count", () => {
  const pages = Array.from({ length: 30 }, (_, i) => i + 1);
  const result = limitPreviewPages(pages);
  assert.equal(result.previewPages.length, 24);
  assert.deepEqual(result.previewPages, pages.slice(0, 24));
  assert.equal(result.totalSelectedCount, 30);
  assert.equal(result.isCapped, true);
  assert.equal(result.hiddenCount, 6);
  // Ensure original array was not mutated
  assert.equal(pages.length, 30);
});

test("limitPreviewPages: supports custom max argument", () => {
  const pages = [2, 4, 6, 8, 10, 12];
  const result = limitPreviewPages(pages, 3);
  assert.deepEqual(result.previewPages, [2, 4, 6]);
  assert.equal(result.totalSelectedCount, 6);
  assert.equal(result.isCapped, true);
  assert.equal(result.hiddenCount, 3);
});
