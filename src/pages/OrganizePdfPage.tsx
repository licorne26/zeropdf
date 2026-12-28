import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Panel, Spinner } from '../components/tool/controls';
import { PageGrid, PageTile } from '../components/tool/PageTile';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { usePdfThumbnails } from '../hooks/usePdfThumbnails';
import { useReorder } from '../hooks/useReorder';
import { useToolTask } from '../hooks/useToolTask';
import { allPages } from '../lib/page-ranges';
import { arrangePages } from '../lib/pdf-pages';
import { downloadBlob, renamePdf } from '../lib/shared';
import { cn } from '../lib/utils';

export default function OrganizePdfPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  /** Remaining pages in their new order, or `null` while nothing has been changed. */
  const [arrangement, setArrangement] = useState<number[] | null>(null);
  const task = useToolTask<Blob>();
  const { count, failed, loading } = usePageCount(file);
  const pages = useMemo(() => allPages(count ?? 0), [count]);
  const { thumbnails, failedPages } = usePdfThumbnails({ file, pageNumbers: pages, maxPreview: Infinity });

  const order = arrangement ?? pages;
  const deleted = pages.filter((page) => !order.includes(page));
  const { itemProps, dragged, target } = useReorder(order, setArrangement);

  const open = (next: File | null) => {
    setFile(next);
    setArrangement(null);
    task.reset();
  };

  const apply = () => file && void task.run(
    () => arrangePages(file, order),
    { label: t('organizePdf.processing'), failure: t('organizePdf.failedOrganize') },
  );

  const tile = (page: number) => ({
    label: t('organizePdf.page', { num: page }),
    image: thumbnails[page],
    failed: failedPages.has(page),
  });

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('organizePdf.title')}
          description={t('organizePdf.subtitle')}
          clearLabel={t('organizePdf.newFile')}
          pageCount={count}
          readError={failed && t('organizePdf.failedRead')}
        />
      )}
      {loading && <Spinner label={t('organizePdf.loading')} />}

      {count !== null && !task.busy && !task.result && (
        <Panel>
          <p className="font-bold">{t('organizePdf.dragInstructions')}</p>
          <PageGrid>
            {order.map((page, index) => (
              <PageTile
                key={page}
                {...tile(page)}
                {...itemProps(index)}
                tabIndex={0}
                className={cn(
                  'cursor-grab',
                  dragged === index && 'opacity-40',
                  target === index && 'border-primary ring-2 ring-primary/40',
                )}
              >
                <Button
                  size="icon-sm"
                  aria-label={`${t('organizePdf.delete')} ${t('organizePdf.page', { num: page })}`}
                  title={order.length === 1 ? t('organizePdf.cannotDeleteAll') : undefined}
                  disabled={order.length === 1}
                  onClick={() => setArrangement(order.filter((other) => other !== page))}
                  className="absolute top-1 right-1"
                >
                  <X />
                </Button>
              </PageTile>
            ))}
          </PageGrid>

          {deleted.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-bold">{t('organizePdf.deletedPages')}</h2>
              <PageGrid className="md:grid-cols-8">
                {deleted.map((page) => (
                  <PageTile
                    key={page}
                    {...tile(page)}
                    highlight="removed"
                    onClick={() => setArrangement([...order, page])}
                  />
                ))}
              </PageGrid>
            </section>
          )}

          <Button size="lg" onClick={apply} disabled={!arrangement} className={primaryActionClass}>
            {t('organizePdf.applyBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('organizePdf.failedOrganize')} />

      {file && task.result && (
        <ResultPanel
          title={t('organizePdf.pdfOrganized')}
          description={t('organizePdf.organizedInfo', { count: order.length })}
          downloadLabel={t('organizePdf.downloadPdf')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_organized.pdf'))}
          restartLabel={t('organizePdf.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
