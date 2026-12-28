import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCw } from 'lucide-react';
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
import { useToolTask } from '../hooks/useToolTask';
import { allPages } from '../lib/page-ranges';
import { rotatePages } from '../lib/pdf-pages';
import { downloadBlob, renamePdf } from '../lib/shared';

export default function RotatePdfPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  /** Added clockwise degrees by page. They keep growing so the preview always turns forwards. */
  const [turns, setTurns] = useState<ReadonlyMap<number, number>>(new Map());
  const task = useToolTask<Blob>();
  const { count, failed, loading } = usePageCount(file);
  const pages = useMemo(() => allPages(count ?? 0), [count]);
  const { thumbnails, failedPages } = usePdfThumbnails({ file, pageNumbers: pages, maxPreview: Infinity });
  const changed = [...turns].filter(([, degrees]) => degrees % 360 !== 0);

  const open = (next: File | null) => {
    setFile(next);
    setTurns(new Map());
    task.reset();
  };

  const turn = (targets: number[], degrees: number) => setTurns((current) => {
    const next = new Map(current);
    for (const page of targets) next.set(page, (next.get(page) ?? 0) + degrees);
    return next;
  });

  const apply = () => file && void task.run(
    () => rotatePages(file, new Map(changed)),
    { label: t('rotatePdf.processing'), failure: t('rotatePdf.failedRotate') },
  );

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('rotatePdf.title')}
          description={t('rotatePdf.subtitle')}
          clearLabel={t('rotatePdf.newFile')}
          pageCount={count}
          readError={failed && t('rotatePdf.failedRead')}
        />
      )}
      {loading && <Spinner label={t('rotatePdf.loading')} />}

      {count !== null && !task.busy && !task.result && (
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold">
              {changed.length > 0
                ? t('rotatePdf.willBeRotated', { count: changed.length })
                : t('rotatePdf.clickToSelect')}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => turn(pages, 90)}>
                <RotateCw aria-hidden /> {t('rotatePdf.rotateAll90')}
              </Button>
              <Button variant="outline" onClick={() => turn(pages, 180)}>{t('rotatePdf.rotateAll180')}</Button>
            </div>
          </div>

          <PageGrid>
            {pages.map((page) => (
              <PageTile
                key={page}
                label={t('rotatePdf.page', { num: page })}
                image={thumbnails[page]}
                failed={failedPages.has(page)}
                rotation={turns.get(page)}
                highlight={(turns.get(page) ?? 0) % 360 !== 0 ? 'selected' : null}
                onClick={() => turn([page], 90)}
              />
            ))}
          </PageGrid>

          <Button size="lg" onClick={apply} disabled={changed.length === 0} className={primaryActionClass}>
            {t('rotatePdf.applyBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('rotatePdf.failedRotate')} />

      {file && task.result && (
        <ResultPanel
          title={t('rotatePdf.pagesRotated')}
          description={t('rotatePdf.rotatedInfo', { count: changed.length })}
          downloadLabel={t('rotatePdf.downloadPdf')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_rotated.pdf'))}
          restartLabel={t('rotatePdf.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
