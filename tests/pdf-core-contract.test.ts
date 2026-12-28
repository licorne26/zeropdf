import assert from "node:assert/strict";
import test from "node:test";
import { PDF, StandardFonts } from "@libpdf/core";
import {
  createTextFixture,
  createTextFormFixture,
  extractFixtureText,
} from "./fixtures/pdf-fixtures.ts";
import { extractPages } from "../src/lib/pdf-split.ts";
import { alternateMixPdfs } from "../src/lib/pdf-alternate-mix.ts";
import { ProcessingCancelledError } from "../src/lib/cancellation.ts";

test("LibPDF contract: merge and split preserve selected fixture pages", async () => {
  const first = await createTextFixture(["merge-first"]);
  const second = await createTextFixture(["merge-second"]);

  const merged = await PDF.merge([first, second]);
  const mergedBytes = await merged.save();
  assert.deepEqual(await extractFixtureText(mergedBytes), [
    "ZeroPDF fixture: merge-first",
    "ZeroPDF fixture: merge-second",
  ]);

  const source = await PDF.load(
    await createTextFixture(["split-first", "split-second", "split-third"]),
  );
  const split = PDF.create();
  await split.copyPagesFrom(source, [1]);
  assert.deepEqual(await extractFixtureText(await split.save()), [
    "ZeroPDF fixture: split-second",
  ]);
});

test("LibPDF contract: page ordering and rotation survive a save/load round trip", async () => {
  const source = await PDF.load(
    await createTextFixture(["order-one", "order-two"]),
  );
  const reordered = PDF.create();
  await reordered.copyPagesFrom(source, [1, 0]);
  reordered.getPages()[0].setRotation(90);

  const result = await PDF.load(await reordered.save());
  assert.equal(result.getPages()[0].rotation, 90);
  assert.deepEqual(await extractFixtureText(await result.save()), [
    "ZeroPDF fixture: order-two",
    "ZeroPDF fixture: order-one",
  ]);
});

test("LibPDF contract: page removal excludes specified pages", async () => {
  const source = await PDF.load(
    await createTextFixture(["remove-one", "remove-two", "remove-three"]),
  );
  const remaining = PDF.create();
  await remaining.copyPagesFrom(source, [0, 2]);

  const result = await PDF.load(await remaining.save());
  assert.equal(result.getPages().length, 2);
  assert.deepEqual(await extractFixtureText(await result.save()), [
    "ZeroPDF fixture: remove-one",
    "ZeroPDF fixture: remove-three",
  ]);
});

test("LibPDF contract: in-place rotation on loaded document persists after save", async () => {
  const source = await PDF.load(
    await createTextFixture(["rotate-inplace-one", "rotate-inplace-two"]),
  );
  assert.equal(source.getPages()[0].rotation, 0);
  assert.equal(source.getPages()[1].rotation, 0);

  source.getPages()[0].setRotation(90);
  source.getPages()[1].setRotation(180);

  const result = await PDF.load(await source.save());
  assert.equal(result.getPages()[0].rotation, 90);
  assert.equal(result.getPages()[1].rotation, 180);
  assert.deepEqual(await extractFixtureText(await result.save()), [
    "ZeroPDF fixture: rotate-inplace-one",
    "ZeroPDF fixture: rotate-inplace-two",
  ]);
});

test("LibPDF contract: text extraction returns authored page text", async () => {
  const bytes = await createTextFixture(["text-extraction-baseline"]);
  assert.deepEqual(await extractFixtureText(bytes), [
    "ZeroPDF fixture: text-extraction-baseline",
  ]);
});

test("LibPDF contract: forms created by pdf-lib can be filled and persisted", async () => {
  const pdf = await PDF.load(await createTextFormFixture());
  const form = pdf.getForm();
  assert.ok(form, "fixture must expose an AcroForm to LibPDF");

  const result = form.fill({ customerName: "Ada Lovelace" });
  assert.deepEqual(result, { filled: ["customerName"], skipped: [] });

  const persisted = await PDF.load(await pdf.save());
  assert.equal(
    persisted.getForm()?.getTextField("customerName")?.getValue(),
    "Ada Lovelace",
  );
});

test("LibPDF contract: a text watermark remains present after save/load", async () => {
  const pdf = await PDF.load(await createTextFixture(["watermark-source"]));
  pdf.getPages()[0].drawText("CONFIDENTIAL", {
    x: 24,
    y: 120,
    font: StandardFonts.HelveticaBold,
    fontSize: 22,
  });

  assert.deepEqual(await extractFixtureText(await pdf.save()), [
    "ZeroPDF fixture: watermark-source\nCONFIDENTIAL",
  ]);
});

test("LibPDF contract: extracting selected pages preserves requested sorted order", async () => {
  const sourceBytes = await createTextFixture(["p1", "p2", "p3", "p4", "p5"]);
  const resultBlob = await extractPages(sourceBytes, [2, 4]);
  const resultBytes = new Uint8Array(await resultBlob.arrayBuffer());
  const resultPdf = await PDF.load(resultBytes);

  assert.equal(resultPdf.getPages().length, 2);
  assert.deepEqual(await extractFixtureText(resultBytes), [
    "ZeroPDF fixture: p2",
    "ZeroPDF fixture: p4",
  ]);
});

test("LibPDF contract: alternating mix interleaves unequal page count documents", async () => {
  const docA = await createTextFixture(["A1", "A2", "A3"]);
  const docB = await createTextFixture(["B1"]);

  const resultBlob = await alternateMixPdfs(docA, docB);
  const resultBytes = new Uint8Array(await resultBlob.arrayBuffer());
  const resultPdf = await PDF.load(resultBytes);

  assert.equal(resultPdf.getPages().length, 4);
  assert.deepEqual(await extractFixtureText(resultBytes), [
    "ZeroPDF fixture: A1",
    "ZeroPDF fixture: B1",
    "ZeroPDF fixture: A2",
    "ZeroPDF fixture: A3",
  ]);
});

test("LibPDF operations reject before loading when already cancelled", async () => {
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    () => extractPages(new Uint8Array(), [1], { signal: controller.signal }),
    ProcessingCancelledError,
  );
  await assert.rejects(
    () => alternateMixPdfs(new Uint8Array(), new Uint8Array(), { signal: controller.signal }),
    ProcessingCancelledError,
  );
});
