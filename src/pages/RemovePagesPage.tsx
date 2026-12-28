import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Panel, Spinner } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import { PageGrid, PageTile } from '../components/tool/PageTile';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { usePdfThumbnails } from '../hooks/usePdfThumbnails';
import { useToolTask } from '../hooks/useToolTask';
import { allPages } from '../lib/page-ranges';
import { removePages } from '../lib/pdf-pages';
import { downloadBlob, renamePdf } from '../lib/shared';

export default function RemovePagesPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const task = useToolTask<Blob>();
  const { count, failed, loading } = usePageCount(file);
  const pages = useMemo(() => allPages(count ?? 0), [count]);
  const { thumbnails, failedPages } = usePdfThumbnails({ file, pageNumbers: pages, maxPreview: Infinity });

  const open = (next: File | null) => {
    setFile(next);
    setMarked(new Set());
    task.reset();
  };

  const toggle = (page: number) => setMarked((current) => {
    const next = new Set(current);
    if (!next.delete(page)) next.add(page);
    return next;
  });

  const remove = () => file && void task.run(
    () => removePages(file, marked),
    { label: t('removePages.removingPages'), failure: t('removePages.failedRemove') },
  );

  const nothingLeft = marked.size === count;
  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('removePages.title')}
          description={t('removePages.subtitle')}
          clearLabel={t('removePages.newFile')}
          pageCount={count}
          readError={failed && t('removePages.failedRead')}
        />
      )}
      {loading && <Spinner label={t('removePages.loading')} />}

      {count !== null && !task.busy && !task.result && (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold">
              {marked.size > 0 ? t('removePages.selectedInfo', { count: marked.size }) : t('removePages.clickToSelect')}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setMarked(new Set(pages))}>{t('removePages.selectAll')}</Button>
              <Button variant="outline" onClick={() => setMarked(new Set())} disabled={marked.size === 0}>
                {t('removePages.clear')}
              </Button>
            </div>
          </div>

          <PageGrid>
            {pages.map((page) => (
              <PageTile
                key={page}
                label={t('removePages.page', { num: page })}
                image={thumbnails[page]}
                failed={failedPages.has(page)}
                highlight={marked.has(page) ? 'removed' : null}
                onClick={() => toggle(page)}
              >
                {marked.has(page) && (
                  <X className="pointer-events-none absolute inset-0 m-auto size-12 text-destructive" aria-hidden />
                )}
              </PageTile>
            ))}
          </PageGrid>

          {nothingLeft && <Notice tone="info">{t('removePages.cannotRemoveAll')}</Notice>}
          <Button
            size="lg"
            onClick={remove}
            disabled={marked.size === 0 || nothingLeft}
            className={primaryActionClass}
          >
            {t('removePages.removingBtn', { count: marked.size })}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('removePages.failedRemove')} />

      {file && task.result && (
        <ResultPanel
          title={t('removePages.pagesRemoved')}
          description={t('removePages.removedInfo', { removed: marked.size, remaining: pages.length - marked.size })}
          downloadLabel={t('removePages.downloadPdf')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_pages_removed.pdf'))}
          restartLabel={t('removePages.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
