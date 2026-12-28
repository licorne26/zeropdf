# ZeroPDF

PDF tools that run entirely in your browser. Files are never uploaded, because there is no server to upload them to.

**Use it at [zeropdf.org](https://www.zeropdf.org)**, or [run it yourself](#run-it-yourself).

![ZeroPDF home page](docs/preview.jpg)

## Tools

| Pages | Convert and shrink | Edit | Forms and security |
| --- | --- | --- | --- |
| Merge | Compress | Add page numbers | Fill forms |
| Split | JPG/PNG to PDF | Add watermark | Sign (drawn signature) |
| Remove pages | PDF to JPG/PNG | Crop | Protect (AES-256) |
| Organize | PDF to text | | Unlock |
| Rotate | | | |
| Extract pages | | | |
| Alternate & mix | | | |

The interface is available in English, German, Spanish, French, Russian and Simplified Chinese.

**Good to know**

- Files can be up to 100 MB. Large documents need a device with enough memory.
- Signatures are pictures placed on a page, not cryptographic signatures.
- Extreme compression may turn pages into images, which removes selectable text.
- Scanned pages contain no text to extract; there is no OCR.

## Run it yourself

You need Node.js 22.13 or later and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/licorne26/zeropdf.git
cd zeropdf
pnpm install
pnpm dev
```

`pnpm build` writes a static site to `dist/`. Any static host can serve it if it maps `/merge-pdf` to `merge-pdf.html`. [wrangler.jsonc](wrangler.jsonc) contains the Cloudflare Workers setup of zeropdf.org; change its name and routes before you deploy your own copy.

## How it works

React and TypeScript, built with Vite. The PDF work is done by [LibPDF](https://github.com/LibPDF-js/core), [pdf-lib](https://github.com/Hopding/pdf-lib), [PDF.js](https://github.com/mozilla/pdf.js), and WebAssembly builds of [MuPDF](https://mupdf.com), [Ghostscript](https://www.ghostscript.com) and [QPDF](https://qpdf.org).

Compression, encryption and decryption run in short-lived Web Workers. Cancelling a job ends its worker, which stops it immediately and frees its memory. [More about the workers](docs/wasm-worker-architecture.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please report security problems [privately](SECURITY.md).

## License

Copyright © 2026 ZeroPDF contributors.

ZeroPDF is free software under the [GNU Affero General Public License, version 3](LICENSE). If you run a modified version as a website, you have to offer its source code to the people who use it; set `SOURCE_URL` in [src/site.ts](src/site.ts) to your repository.

The license does not cover the ZeroPDF name and logo. Components by other authors are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

ZeroPDF began as a derivative of [mydevicemypdf](https://github.com/kiranscript/mydevicemypdf) by Kiran and has since been rewritten. Thank you for the starting point.
