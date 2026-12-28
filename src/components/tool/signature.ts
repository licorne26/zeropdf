import type { SignatureBox } from '../../lib/signature-box.ts';

/** Resolution of the drawing surface, and with it the proportions of every signature. */
export const SIGNATURE_SIZE = { width: 2000, height: 600 };

export const INITIAL_BOX: SignatureBox = { x: 35, y: 45, width: 30 };
