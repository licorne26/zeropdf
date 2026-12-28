/** Decides which of the files a visitor picked or dropped a tool can work with. */

export const MAX_FILE_MB = 100;

export const FILE_KINDS = {
  pdf: { accept: '.pdf,application/pdf', matches: (file: File) => /\.pdf$/i.test(file.name) },
  image: { accept: 'image/jpeg,image/png', matches: (file: File) => /^image\/(jpe?g|png)$/.test(file.type) },
} as const;

export type FileKind = keyof typeof FILE_KINDS;

export interface RejectedFile {
  name: string;
  reason: 'type' | 'size';
}

export function sortFiles(files: Iterable<File>, kind: FileKind): { accepted: File[]; rejected: RejectedFile[] } {
  const accepted: File[] = [];
  const rejected: RejectedFile[] = [];
  for (const file of files) {
    if (!FILE_KINDS[kind].matches(file)) rejected.push({ name: file.name, reason: 'type' });
    else if (file.size > MAX_FILE_MB * 1024 * 1024) rejected.push({ name: file.name, reason: 'size' });
    else accepted.push(file);
  }
  return { accepted, rejected };
}
