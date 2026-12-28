import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_FILE_MB, sortFiles, type FileKind } from '../lib/file-intake.ts';
import { usePageFileDrop } from './usePageFileDrop';

interface FileIntakeOptions {
  kind: FileKind;
  onFiles: (files: File[]) => void;
  /** Whether files dropped anywhere on the page are taken too. */
  acceptDrops?: boolean;
}

/** Checks picked and dropped files, passes on the usable ones and explains the rest. */
export function useFileIntake({ kind, onFiles, acceptDrops = true }: FileIntakeOptions) {
  const { t } = useTranslation();
  const [problem, setProblem] = useState<string | null>(null);

  const receive = (files: Iterable<File>) => {
    const { accepted, rejected: [first] } = sortFiles(files, kind);
    if (!first) setProblem(null);
    else if (first.reason === 'size') {
      setProblem(t('components.multiFileDropzone.errorTooBig', { name: first.name, max: MAX_FILE_MB }));
    } else {
      setProblem(kind === 'pdf'
        ? t('components.multiFileDropzone.errorNotPdf', { name: first.name })
        : `${first.name}: ${t('jpgToPdf.supportedFormats')}`);
    }
    if (accepted.length > 0) onFiles(accepted);
  };

  const isDragging = usePageFileDrop({ enabled: acceptDrops, onFilesDrop: receive });
  return { problem, isDragging: acceptDrops && isDragging, receive };
}
