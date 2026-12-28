// Browser shim for Node.js 'fs' module.
// The WASM packages import 'fs' but Emscripten provides its own virtual
// filesystem at runtime — this shim prevents Vite warnings.
export default {};
