import { useDeferredValue, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Field, Panel, Spinner } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import { PageGrid, PageTile } from '../components/tool/PageTile';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { inputClass, primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { limitPreviewPages, MAX_PREVIEW_PAGES, usePdfThumbnails } from '../hooks/usePdfThumbnails.ts';
import { useToolTask } from '../hooks/useToolTask';
import { parsePageRange } from '../lib/page-ranges';
import { extractPages } from '../lib/pdf-split';
import { downloadBlob, formatBytes, renamePdf } from '../lib/shared';

export default function ExtractPagesPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [range, setRange] = useState('');
  const task = useToolTask<Blob>();
  const { count, failed, loading } = usePageCount(file);

  const selection = useMemo(() => parsePageRange(range, count ?? 0), [range, count]);
  // Typing stays responsive because thumbnails follow at a lower priority.
  const preview = limitPreviewPages(useDeferredValue(selection) ?? []);
  const { thumbnails, failedPages, isLoading } = usePdfThumbnails({ file, pageNumbers: preview.previewPages });

  const open = (next: File | null) => {
    setFile(next);
    setRange('');
    task.reset();
  };

  const extract = () => {
    if (!file || !selection) return;
    void task.run(
      ({ signal, report }) => extractPages(file, selection, {
        signal,
        onProgress: (percent) => report(
          percent,
          t(percent < 40 ? 'extractPages.loadingPdf' : percent < 70 ? 'extractPages.copyingPages' : 'extractPages.savingDocument'),
        ),
      }),
      { label: t('extractPages.processing'), failure: t('extractPages.failedExtract') },
    );
  };

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('extractPages.title')}
          description={t('extractPages.subtitle')}
          clearLabel={t('extractPages.newFile')}
          pageCount={count}
          readError={failed && t('extractPages.failedRead')}
        />
      )}
      {loading && <Spinner label={t('extractPages.loading')} />}

      {count !== null && !task.busy && !task.result && (
        <Panel>
          <Field label={t('extractPages.enterRanges')}>
            <input
              value={range}
              onChange={(event) => setRange(event.target.value)}
              placeholder={t('extractPages.rangePlaceholder')}
              className={inputClass}
            />
            {range.trim() && !selection && (
              <span role="alert" className="font-medium text-destructive">
                {t('extractPages.errorOutOfBounds', { total: count })}
              </span>
            )}
          </Field>

          {preview.totalSelectedCount > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-black">
                {t('extractPages.previewTitle', { count: preview.totalSelectedCount })}
              </h2>
              {preview.isCapped && (
                <Notice tone="info">
                  {t('extractPages.previewLimitNotice', { limit: MAX_PREVIEW_PAGES, total: preview.totalSelectedCount })}
                </Notice>
              )}
              <PageGrid aria-busy={isLoading} className="max-h-96 overflow-y-auto">
                {preview.previewPages.map((page) => (
                  <PageTile
                    key={page}
                    label={t('extractPages.pageLabel', { num: page })}
                    image={thumbnails[page]}
                    failed={failedPages.has(page)}
                  />
                ))}
              </PageGrid>
            </section>
          )}

          <Button size="lg" onClick={extract} disabled={!selection} className={primaryActionClass}>
            {t('extractPages.extractBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('extractPages.failedExtract')} />

      {file && task.result && (
        <ResultPanel
          title={t('extractPages.complete')}
          description={formatBytes(task.result.size)}
          downloadLabel={t('extractPages.download')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_extracted.pdf'))}
          restartLabel={t('extractPages.newFile')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
