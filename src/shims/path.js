// Browser shim for Node.js 'path' module.
// The WASM packages (qpdf-wasm, ghostscript-wasm) import 'path' but
// Emscripten provides its own FS layer at runtime — this shim is never
// actually called in the browser code path.
export default {};
export const sep = '/';
export const delimiter = ':';
export function resolve(...args) { return args.join('/'); }
export function join(...args) { return args.join('/'); }
export function dirname(p) { return p.split('/').slice(0, -1).join('/') || '.'; }
export function basename(p, ext) {
  const base = p.split('/').pop() || '';
  return ext && base.endsWith(ext) ? base.slice(0, -ext.length) : base;
}
export function extname(p) { const m = p.match(/\.[^./]+$/); return m ? m[0] : ''; }
export function normalize(p) { return p; }
export function relative(from, to) { return to; }
export function isAbsolute(p) { return p.startsWith('/'); }
