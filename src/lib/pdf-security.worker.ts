/**
 * PDF Security Worker
 *
 * Runs PDF encryption and decryption off the main thread using @libpdf/core.
 * All processing is performed locally in the browser. Moving CPU-intensive
 * cryptographic operations into this Web Worker ensures the UI thread stays
 * completely responsive without blocking.
 *
 * @module pdf-security.worker
 */

import { PDF } from "@libpdf/core";

// Local ambient override for the worker global scope. The project's
// tsconfig includes the "DOM" lib (needed for the main-thread bundle), which
// types `self` as `Window` and gives `postMessage` the wrong signature
// (it expects a `targetOrigin` string, not a transfer list). This narrow
// shadowing declaration — scoped to this module only — fixes that without
// touching the rest of the app's global types.
declare const self: {
  onmessage: ((event: MessageEvent) => void) | null;
  postMessage: (message: unknown, transfer?: Transferable[]) => void;
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface ProtectPermissions {
  printing?: boolean;
  printHighQuality?: boolean;
  copying?: boolean;
  modifying?: boolean;
  annotating?: boolean;
  fillingForms?: boolean;
  accessibility?: boolean;
  assembling?: boolean;
}

export interface UnlockRequest {
  id: number;
  type: "unlock";
  buffer: ArrayBuffer;
  password?: string;
}

export interface ProtectRequest {
  id: number;
  type: "protect";
  buffer: ArrayBuffer;
  userPassword: string;
  ownerPassword: string;
  permissions?: ProtectPermissions;
}

export type WorkerRequest = UnlockRequest | ProtectRequest;

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

async function handleUnlock(req: UnlockRequest): Promise<Uint8Array> {
  const bytes = new Uint8Array(req.buffer);
  let pdf: PDF;

  try {
    pdf = await PDF.load(bytes, { credentials: req.password });
  } catch {
    throw new Error("Incorrect password or unsupported encryption format.");
  }

  // Unencrypted PDF: return original bytes directly to avoid unnecessary re-saving
  if (!pdf.isEncrypted) {
    return bytes;
  }

  if (!pdf.isAuthenticated) {
    throw new Error("Incorrect password. Please try again.");
  }

  try {
    pdf.removeProtection();
  } catch (err: unknown) {
    const error = err as { name?: string; code?: string; message?: string };
    if (
      error?.name === "PermissionDeniedError" ||
      error?.code === "PERMISSION_DENIED" ||
      (typeof error?.message === "string" &&
        error.message.includes("requires owner access or modify permission"))
    ) {
      throw new Error(
        "Owner password required. The provided password does not have permission to remove protection from this document.",
      );
    }
    throw err;
  }

  const result = await pdf.save();
  return result;
}

async function handleProtect(req: ProtectRequest): Promise<Uint8Array> {
  const bytes = new Uint8Array(req.buffer);
  const pdf = await PDF.load(bytes);

  const print = req.permissions?.printing ?? true;
  const modify = req.permissions?.modifying ?? false;
  const copy = req.permissions?.copying ?? false;

  pdf.setProtection({
    userPassword: req.userPassword,
    ownerPassword: req.ownerPassword,
    algorithm: "AES-256",
    permissions: {
      print,
      printHighQuality: req.permissions?.printHighQuality ?? print,
      copy,
      modify,
      annotate: req.permissions?.annotating ?? modify,
      fillForms: req.permissions?.fillingForms ?? modify,
      accessibility: req.permissions?.accessibility ?? true,
      assemble: req.permissions?.assembling ?? modify,
    },
  });

  const result = await pdf.save();
  return result;
}

// ---------------------------------------------------------------------------
// Message dispatch
// ---------------------------------------------------------------------------
self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;

  try {
    const data =
      req.type === "unlock"
        ? await handleUnlock(req)
        : await handleProtect(req);

    // Make sure we pass an ArrayBuffer view that can be transferred cleanly
    const transferBuffer = data.buffer.slice(
      data.byteOffset,
      data.byteOffset + data.byteLength,
    );

    self.postMessage(
      { id: req.id, ok: true, buffer: transferBuffer },
      [transferBuffer],
    );
  } catch (err) {
    self.postMessage({
      id: req.id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
