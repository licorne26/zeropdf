# Contributing

Bug reports, translations and code are welcome. Please open an issue before you start on a larger change.

## Setup

You need Node.js 22.13 or later and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Run `pnpm check` before you open a pull request. It lints, runs the tests and builds the site. The tests run in Node and do not cover rendering or the WebAssembly engines, so try the tools you changed in a browser too.

## Ground rules

- **Files stay on the device.** No uploads, analytics, remote fonts or third-party widgets.
- **Pages do not import PDF engines.** They call functions in `src/lib`. ESLint enforces this.
- **Heavy engines run in workers, one at a time.** Several WebAssembly heaps at once crash phones. See [docs/wasm-worker-architecture.md](docs/wasm-worker-architecture.md).
- **Interface text is translated.** Add new keys to every file in `src/i18n/locales`; a test compares them.
- **Never commit real documents.** Tests create the PDFs they need.

## Adding a tool

1. Put the PDF work into a function in `src/lib`, with a test.
2. Build the page in `src/pages` from the parts in `src/components/tool` and the `useToolTask` hook. `RotatePdfPage.tsx` is a good example.
3. Add it to `src/App.tsx`, `src/tool-catalog.ts` and `src/seo/routes.ts`.
4. Add its texts to all locales.

## License

Contributions are licensed under [AGPL-3.0](LICENSE), like the rest of the project. Only submit code you have the right to license this way.
