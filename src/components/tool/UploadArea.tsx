import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useFileIntake } from '../../hooks/useFileIntake';
import { FILE_KINDS, type FileKind } from '../../lib/file-intake.ts';
import { cn } from '../../lib/utils';
import { buttonVariants } from '../ui/button';
import Notice from './Notice';

interface UploadAreaProps {
  onFiles: (files: File[]) => void;
  kind?: FileKind;
  multiple?: boolean;
  title: string;
  description: string;
  /** Leaves out the heading and most of the height, for adding more files later on. */
  compact?: boolean;
}

/** Heading and file button of a tool. Files can also be dropped anywhere on the page. */
export default function UploadArea({
  onFiles, kind = 'pdf', multiple = false, title, description, compact = false,
}: UploadAreaProps) {
  const { t } = useTranslation();
  const inputId = useId();
  const { problem, isDragging, receive } = useFileIntake({ kind, onFiles });

  const copy = multiple ? 'components.multiFileDropzone' : 'components.fileDropzone';
  const texts = kind === 'image'
    ? { button: t('jpgToPdf.selectFiles'), hint: t('jpgToPdf.dropHint') }
    : { button: t(`${copy}.selectButton`), hint: t(`${copy}.dropHint`) };

  return (
    <div className="flex flex-col gap-4">
      <section
        className={cn(
          'relative flex flex-col items-center justify-center rounded-2xl p-6 text-center transition-colors',
          compact ? 'border-2 border-dashed border-border' : 'min-h-[max(26rem,calc(100svh-20rem))]',
          isDragging && 'bg-muted',
        )}
      >
        {!compact && (
          <header className="mb-10 max-w-3xl">
            <h1 className="mb-3 text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
            <p className="text-lg text-muted-foreground">{description}</p>
          </header>
        )}

        <input
          id={inputId}
          type="file"
          accept={FILE_KINDS[kind].accept}
          multiple={multiple}
          className="peer sr-only"
          onChange={(event) => {
            receive(event.target.files ?? []);
            // Without this, picking the same file twice in a row does nothing.
            event.target.value = '';
          }}
        />
        <label
          htmlFor={inputId}
          className={cn(
            buttonVariants({ size: compact ? 'lg' : 'upload' }),
            'cursor-pointer peer-focus-visible:ring-3 peer-focus-visible:ring-ring',
          )}
        >
          {texts.button}
        </label>
        <p className="mt-3 text-sm text-muted-foreground">{texts.hint}</p>

        {isDragging && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-2xl bg-background/80 text-2xl font-black">
            {t(`${copy}.dragOverlay`)}
          </div>
        )}
      </section>
      {problem && <Notice tone="error">{problem}</Notice>}
    </div>
  );
}
