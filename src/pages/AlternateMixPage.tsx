import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Panel } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import { PageGrid, PageTile } from '../components/tool/PageTile';
import { FileSummary } from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import UploadArea from '../components/tool/UploadArea';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { usePdfThumbnails } from '../hooks/usePdfThumbnails';
import { useToolTask } from '../hooks/useToolTask';
import { allPages } from '../lib/page-ranges';
import { alternateMixPdfs } from '../lib/pdf-alternate-mix';
import { downloadBlob, formatBytes, renamePdf } from '../lib/shared';
import { cn } from '../lib/utils';

/** Pages of each document shown before mixing. */
const PREVIEW_PAGES = 24;

function useDocument(file: File | null) {
  const pages = usePageCount(file);
  const numbers = useMemo(() => allPages(Math.min(pages.count ?? 0, PREVIEW_PAGES)), [pages.count]);
  const { thumbnails, failedPages } = usePdfThumbnails({ file, pageNumbers: numbers });
  return { file, ...pages, numbers, thumbnails, failedPages };
}

export default function AlternateMixPage() {
  const { t } = useTranslation();
  const [first, setFirst] = useState<File | null>(null);
  const [second, setSecond] = useState<File | null>(null);
  const task = useToolTask<Blob>();

  const slots = [
    { ...useDocument(first), clear: () => setFirst(null), title: t('alternateMix.fileA'), mark: 'A', color: 'bg-blue-600' },
    { ...useDocument(second), clear: () => setSecond(null), title: t('alternateMix.fileB'), mark: 'B', color: 'bg-orange-600' },
  ];
  const [a, b] = slots;

  /** Fills the free slots in order. */
  const add = (files: File[]) => {
    const waiting = [...files];
    if (!first) setFirst(waiting.shift() ?? null);
    if (!second) setSecond(waiting.shift() ?? null);
  };

  const startOver = () => {
    setFirst(null);
    setSecond(null);
    task.reset();
  };

  const mix = () => first && second && void task.run(
    ({ signal, report }) => alternateMixPdfs(first, second, {
      signal,
      onProgress: (percent) => report(
        percent,
        t(percent < 20 ? 'alternateMix.loadingPdfs' : percent < 95 ? 'alternateMix.processing' : 'alternateMix.savingDocument'),
      ),
    }),
    { label: t('alternateMix.readingDocuments'), failure: t('alternateMix.failedMix') },
  );

  const editing = !task.busy && !task.result;
  const nothingYet = !first && !second;
  const previewRows = allPages(Math.max(a.numbers.length, b.numbers.length));

  return (
    <ToolPage>
      {editing && (!first || !second) && (
        <UploadArea
          multiple
          compact={!nothingYet}
          title={t('alternateMix.title')}
          description={t('alternateMix.subtitle')}
          onFiles={add}
        />
      )}

      {editing && !nothingYet && (
        <div className="grid gap-4 sm:grid-cols-2">
          {slots.map((slot) => (
            <section key={slot.mark} className="flex min-w-0 flex-col gap-2">
              <h2 className="text-lg font-black">{slot.title}</h2>
              {slot.file ? (
                <FileSummary
                  file={slot.file}
                  details={slot.count ? t('components.pageCount', { count: slot.count }) : null}
                  actionLabel={t('merge.removeFile')}
                  onAction={slot.clear}
                />
              ) : (
                <p className="rounded-2xl bg-muted p-5 text-sm text-muted-foreground">{t('alternateMix.awaitingFile')}</p>
              )}
              {slot.failed && <Notice tone="error">{t('extractPages.failedRead')}</Notice>}
            </section>
          ))}
        </div>
      )}

      {editing && a.count !== null && b.count !== null && (
        <Panel>
          <p className="text-center font-bold">
            {t('alternateMix.pageSummary', { countA: a.count, countB: b.count, total: a.count + b.count })}
          </p>
          <PageGrid className="max-h-[32rem] overflow-y-auto">
            {previewRows.flatMap((page) => slots
              .filter((slot) => slot.numbers.includes(page))
              .map((slot) => (
                <PageTile
                  key={`${slot.mark}${page}`}
                  label={t('extractPages.pageLabel', { num: page })}
                  image={slot.thumbnails[page]}
                  failed={slot.failedPages.has(page)}
                >
                  <span className={cn('absolute top-1 left-1 rounded px-1.5 text-xs font-black text-white', slot.color)}>
                    {slot.mark}
                  </span>
                </PageTile>
              )))}
          </PageGrid>
          <Button size="lg" onClick={mix} className={primaryActionClass}>{t('alternateMix.mixBtn')}</Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('alternateMix.failedMix')} />

      {first && second && task.result && (
        <ResultPanel
          title={t('alternateMix.complete')}
          description={formatBytes(task.result.size)}
          downloadLabel={t('alternateMix.download')}
          onDownload={() => task.result
            && downloadBlob(task.result, `${renamePdf(first.name, '_')}${renamePdf(second.name, '_mixed.pdf')}`)}
          restartLabel={t('merge.tryAnother')}
          onRestart={startOver}
        />
      )}
    </ToolPage>
  );
}
