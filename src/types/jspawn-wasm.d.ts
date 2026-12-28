/** The two @jspawn packages are command-line tools compiled with the same Emscripten setup. */
interface EmscriptenCli {
  /** Runs `main(argc, argv)` and returns its exit code. */
  callMain(args: string[]): number;
  /** In-memory file system used to pass documents in and out. */
  FS: {
    readFile(path: string): Uint8Array;
    writeFile(path: string, contents: Uint8Array): void;
  };
}

interface EmscriptenCliOptions {
  locateFile?(fileName: string, scriptDirectory: string): string;
  print?(line: string): void;
  printErr?(line: string): void;
}

type EmscriptenCliFactory = (options?: EmscriptenCliOptions) => Promise<EmscriptenCli>;

declare module '@jspawn/ghostscript-wasm' {
  const createGhostscript: EmscriptenCliFactory;
  export default createGhostscript;
}

declare module '@jspawn/qpdf-wasm' {
  const createQpdf: EmscriptenCliFactory;
  export default createQpdf;
}
