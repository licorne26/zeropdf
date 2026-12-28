import { writeFile } from "node:fs/promises";
import { PDF, StandardFonts } from "@libpdf/core";

const destination = process.argv[2];
const protectedFixture = process.argv.includes("--protected");
if (!destination) {
  throw new Error("Usage: node write-browser-smoke-fixture.mjs <destination.pdf>");
}

const pdf = PDF.create();
const page = pdf.addPage({ width: 300, height: 300 });
page.drawText("ZeroPDF browser smoke fixture", {
  x: 24,
  y: 240,
  font: StandardFonts.Helvetica,
  fontSize: 16,
});

if (protectedFixture) {
  pdf.setProtection({
    userPassword: "browser-open-password",
    ownerPassword: "browser-owner-password",
    algorithm: "AES-256",
    permissions: { modify: false },
  });
}

await writeFile(destination, await pdf.save());
