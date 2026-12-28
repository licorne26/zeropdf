/**
 * Password protection and removal. The AES work happens in `pdf-security.worker.ts`,
 * so the page stays responsive while a large document is encrypted.
 */

import { readFileForWorker, runBinaryWorkerTask } from './binary-worker-task.ts';

/** What readers may do with the document when they only know the open password. */
export type ProtectPermission =
  | 'printing'
  | 'printHighQuality'
  | 'copying'
  | 'modifying'
  | 'annotating'
  | 'fillingForms'
  | 'accessibility'
  | 'assembling';

export type ProtectPermissions = Partial<Record<ProtectPermission, boolean>>;

export interface ProtectOptions {
  /** Needed to open the document. */
  userPassword: string;
  /** Needed to change its permissions. */
  ownerPassword: string;
  permissions?: ProtectPermissions;
  signal?: AbortSignal;
}

let nextRequestId = 1;

const WORKER_TIMEOUT_MS = 120_000;

function callSecurityWorker<TRequest extends { id: number }>(
  request: TRequest,
  buffer: ArrayBuffer,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  return runBinaryWorkerTask({
    createWorker: () => new Worker(new URL('./pdf-security.worker.ts', import.meta.url), { type: 'module' }),
    request,
    transfer: [buffer],
    signal,
    timeoutMs: WORKER_TIMEOUT_MS,
    timeoutMessage: 'Timed out waiting for the PDF security worker. Please try again.',
    crashMessage: 'PDF security worker crashed',
  });
}


/** Encrypts a PDF with AES-256. */
export async function protectPdf(
  file: File,
  options: ProtectOptions,
): Promise<Blob> {
  const buffer = await readFileForWorker(file, options.signal);
  const id = nextRequestId++;

  const resultBuffer = await callSecurityWorker(
    {
      id,
      type: "protect",
      buffer,
      userPassword: options.userPassword,
      ownerPassword: options.ownerPassword,
      permissions: options.permissions,
    },
    buffer,
    options.signal,
  );

  return new Blob([resultBuffer], { type: "application/pdf" });
}

/** Returns a copy without encryption. Rejects when the password does not fit. */
export async function unlockPdf(file: File, password?: string, signal?: AbortSignal): Promise<Blob> {
  const buffer = await readFileForWorker(file, signal);
  const id = nextRequestId++;

  const resultBuffer = await callSecurityWorker(
    { id, type: "unlock", buffer, password },
    buffer,
    signal,
  );

  return new Blob([resultBuffer], { type: "application/pdf" });
}
