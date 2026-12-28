import { useTranslation } from 'react-i18next';
import { useFileIntake } from '../../hooks/useFileIntake';
import { formatBytes } from '../../lib/shared';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import Notice from './Notice';
import { Panel } from './controls';
import UploadArea from './UploadArea';

interface PdfPickerProps {
  file: File | null;
  /** Receives the new file, or `null` when the visitor wants to start over. */
  onChange: (file: File | null) => void;
  title: string;
  description: string;
  clearLabel: string;
  pageCount?: number | null;
  /** Shown when the open file turned out to be unusable. */
  readError?: string | false;
}

/** Upload area that turns into a one-line summary once a PDF is open. */
export default function PdfPicker({ file, onChange, title, description, clearLabel, pageCount, readError }: PdfPickerProps) {
  const { t } = useTranslation();
  // A PDF dropped on the page while one is open replaces it.
  const { problem, isDragging } = useFileIntake({
    kind: 'pdf',
    onFiles: ([next]) => onChange(next),
    acceptDrops: file !== null,
  });

  if (!file) return <UploadArea title={title} description={description} onFiles={([next]) => onChange(next)} />;

  return (
    <>
      <FileSummary
        file={file}
        details={pageCount ? t('components.pageCount', { count: pageCount }) : null}
        actionLabel={clearLabel}
        onAction={() => onChange(null)}
        highlighted={isDragging}
      />
      {(problem || readError) && <Notice tone="error">{problem || readError}</Notice>}
    </>
  );
}

interface FileSummaryProps {
  file: File;
  details?: string | null;
  actionLabel: string;
  onAction: () => void;
  highlighted?: boolean;
}

export function FileSummary({ file, details, actionLabel, onAction, highlighted }: FileSummaryProps) {
  return (
    <Panel className={cn('flex-row items-center justify-between gap-4 p-4', highlighted && 'bg-muted')}>
      <div className="min-w-0">
        <p className="truncate text-base font-bold">{file.name}</p>
        <p className="text-muted-foreground">{[formatBytes(file.size), details].filter(Boolean).join(' · ')}</p>
      </div>
      <Button variant="destructive" onClick={onAction} className="font-bold">{actionLabel}</Button>
    </Panel>
  );
}
