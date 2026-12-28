// Browser shim for Node.js 'crypto' module.
// The WASM packages import 'crypto' but Emscripten provides its own
// implementation at runtime — this shim prevents Vite warnings.
export default {};
