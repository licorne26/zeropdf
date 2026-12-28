import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "url";
import { resolve, dirname } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  worker: {
    // Security and compression workers bundle PDF/WASM engines. Keep workers
    // as ES modules so their dependency graphs can be split consistently.
    format: "es",
  },
  optimizeDeps: {
    // The compression worker loads MuPDF dynamically. Pre-bundle it so the
    // first development request does not depend on late dependency discovery.
    include: ["mupdf"],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
      // Vite cannot pre-bundle the .mjs wrappers of these packages, so their plain .js files are used.
      "@jspawn/ghostscript-wasm": resolve(
        __dirname,
        "node_modules/@jspawn/ghostscript-wasm/gs.js",
      ),
      "@jspawn/qpdf-wasm": resolve(
        __dirname,
        "node_modules/@jspawn/qpdf-wasm/qpdf.js",
      ),
      // Node.js built-ins imported by WASM packages — these packages use
      // Emscripten's virtual FS at runtime so the Node.js imports are dead
      // code in the browser. Provide browser-compatible stubs to avoid
      // Vite's "externalized for browser compatibility" warnings.
      path: resolve(__dirname, "src/shims/path.js"),
      "node:path": resolve(__dirname, "src/shims/path.js"),
      fs: resolve(__dirname, "src/shims/fs.js"),
      "node:fs": resolve(__dirname, "src/shims/fs.js"),
      crypto: resolve(__dirname, "src/shims/crypto.js"),
      "node:crypto": resolve(__dirname, "src/shims/crypto.js"),
      module: resolve(__dirname, "src/shims/module.js"),
      "node:module": resolve(__dirname, "src/shims/module.js"),
    },
  },
});
