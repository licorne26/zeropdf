/**
 * Small, programmatically generated PDF fixtures for regression tests.
 *
 * These fixtures contain only identifiers authored in this repository. They
 * have no external source material, licensing requirements, or user data.
 */

import { PDF, StandardFonts } from "@libpdf/core";
import {
  PDFDocument,
  StandardFonts as PdfLibStandardFonts,
  rgb,
} from "pdf-lib";

export const FIXTURE_LICENSE_NOTE =
  "Generated during tests from repository-authored strings; no external content.";

export async function createTextFixture(
  pageLabels: string[],
): Promise<Uint8Array> {
  const pdf = PDF.create();

  for (const label of pageLabels) {
    const page = pdf.addPage({ width: 300, height: 300 });
    page.drawText(`ZeroPDF fixture: ${label}`, {
      x: 24,
      y: 252,
      font: StandardFonts.Helvetica,
      fontSize: 16,
    });
  }

  return pdf.save();
}

/**
 * Creates a minimal AcroForm fixture with pdf-lib. The production code must
 * continue to read and update such commonly generated forms with LibPDF.
 */
export async function createTextFormFixture(): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([300, 300]);
  const font = await pdf.embedFont(PdfLibStandardFonts.Helvetica);
  const field = pdf.getForm().createTextField("customerName");

  field.addToPage(page, {
    x: 24,
    y: 200,
    width: 200,
    height: 24,
    font,
    textColor: rgb(0, 0, 0),
  });

  return pdf.save();
}

export async function extractFixtureText(bytes: Uint8Array): Promise<string[]> {
  const pdf = await PDF.load(bytes);
  return (await pdf.extractText()).map((page) => page.text);
}
