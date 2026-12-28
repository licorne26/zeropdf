# Guide for coding agents

ZeroPDF is a static site with PDF tools that run in the browser. There is no backend, and there must not be one: files never leave the device.

## Commands

```bash
pnpm dev        # development server
pnpm check      # lint, tests and production build; run before finishing
pnpm test       # Node's test runner with type stripping
```

The tests do not cover rendering or the WebAssembly engines. Try changed tools in a browser.

## Map

- `src/tool-catalog.ts`: all tools, for the home page, menus and sitemap
- `src/App.tsx`: routes; `src/seo/routes.ts`: metadata for the same routes (a test compares both)
- `src/pages`: one file per page
- `src/components/tool`: parts every tool page is made of
- `src/hooks/useToolTask.ts`: runs a job with progress, cancellation, errors and a result
- `src/lib`: PDF work without UI; only code in here imports PDF engines
- `src/i18n/locales`: six languages with identical keys
- `scripts/prerender.ts`: static HTML per route after the Vite build
- `scripts/sync-wasm.mjs`: copies the WebAssembly files from `node_modules` to `public/`

## Conventions

- Page numbers are 1-based everywhere outside the engines.
- Which engine does what: LibPDF edits documents and handles passwords and forms. pdf-lib covers what LibPDF lacks (crop boxes, signatures, images to PDF, page numbers). PDF.js only renders and reads text. MuPDF, Ghostscript and QPDF only compress.
- Compression engines run one after another in their own workers; see `docs/wasm-worker-architecture.md`.
- Modules loaded by the tests import with file extensions and without the `@/` alias.
- The `@jspawn` packages are aliased to their `.js` files in `vite.config.ts` because their `.mjs` wrappers break in Vite.
