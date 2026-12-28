import { useEffect, useState } from 'react';
import { getPdfPageCount } from '../lib/pdf-document.ts';

interface Reading {
  file: File;
  count: number | null;
  failed: boolean;
}

/** Number of pages in `file`: `null` until it is known. */
export function usePageCount(file: File | null): { count: number | null; failed: boolean; loading: boolean } {
  const [reading, setReading] = useState<Reading | null>(null);

  useEffect(() => {
    if (!file) return;
    let current = true;
    const finish = (count: number | null) => {
      if (current) setReading({ file, count, failed: count === null });
    };
    getPdfPageCount(file).then(finish, () => finish(null));
    return () => { current = false; };
  }, [file]);

  // Ignore the answer for a file that has been replaced in the meantime.
  const known = file !== null && reading?.file === file ? reading : null;
  return {
    count: known?.count ?? null,
    failed: known?.failed ?? false,
    loading: file !== null && known === null,
  };
}
