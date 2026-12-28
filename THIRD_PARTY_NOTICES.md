# Third-party notices

ZeroPDF as a whole is distributed under the [AGPL-3.0](LICENSE). It includes or builds on the components below, which stay under the licenses of their authors. The full texts are in the `LICENSE` files of the npm packages.

## PDF engines

| Component | License | Source |
| --- | --- | --- |
| MuPDF.js | AGPL-3.0-or-later | https://cgit.ghostscript.com/mupdf.git/ |
| Ghostscript, as `@jspawn/ghostscript-wasm` | AGPL-3.0 | https://github.com/jsscheller/ghostscript-wasm |
| QPDF, as `@jspawn/qpdf-wasm` | Apache-2.0 | https://github.com/jsscheller/qpdf-wasm |
| PDF.js | Apache-2.0 | https://github.com/mozilla/pdf.js |
| LibPDF | MIT | https://github.com/LibPDF-js/core |
| pdf-lib | MIT | https://github.com/Hopding/pdf-lib |

The WebAssembly files are the unmodified ones from these npm packages. `scripts/sync-wasm.mjs` copies them into `public/` during installation.

## Interface

| Component | License | Source |
| --- | --- | --- |
| React, React DOM | MIT | https://github.com/facebook/react |
| React Router | MIT | https://github.com/remix-run/react-router |
| i18next, react-i18next | MIT | https://github.com/i18next |
| Base UI | MIT | https://github.com/mui/base-ui |
| shadcn/ui (`src/components/ui`, design tokens) | MIT | https://github.com/shadcn-ui/ui |
| Tailwind CSS, tw-animate-css, tailwind-merge, clsx | MIT | https://github.com/tailwindlabs/tailwindcss |
| class-variance-authority | Apache-2.0 | https://github.com/joe-bell/cva |
| JSZip | MIT (dual-licensed with GPL-3.0) | https://github.com/Stuk/jszip |
| Lucide icons | ISC | https://github.com/lucide-icons/lucide |
| country-flag-icons | MIT | https://gitlab.com/catamphetamine/country-flag-icons |
| Geist typeface | OFL-1.1 | https://github.com/vercel/geist-font |

## mydevicemypdf

ZeroPDF started from [mydevicemypdf](https://github.com/kiranscript/mydevicemypdf). The code has been rewritten since, but the original notice is kept with thanks:

```text
MIT License

Copyright (c) 2026 Kiran

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
