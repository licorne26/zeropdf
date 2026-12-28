import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { Checkbox, Choices, Field, Panel, Spinner } from '../components/tool/controls';
import { PageGrid, PageTile } from '../components/tool/PageTile';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { inputClass, primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { limitPreviewPages, usePdfThumbnails } from '../hooks/usePdfThumbnails';
import { useToolTask } from '../hooks/useToolTask';
import { allPages, formatPageRange, parsePageRange } from '../lib/page-ranges';
import { splitIntoOneFile, splitIntoSinglePages, type SplitPart } from '../lib/pdf-split';
import { downloadBlob, formatBytes, renamePdf, zipFiles } from '../lib/shared';

export default function SplitPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [everyPage, setEveryPage] = useState(false);
  const [range, setRange] = useState<string | null>(null);
  const [combine, setCombine] = useState(true);
  const task = useToolTask<SplitPart[]>();
  const { count, failed, loading } = usePageCount(file);

  const pages = useMemo(() => allPages(count ?? 0), [count]);
  // Until the visitor types something, the whole document is selected.
  const rangeText = range ?? (count ? formatPageRange(pages) : '');
  const selection = everyPage ? pages : parsePageRange(rangeText, count ?? 0);
  const selected = new Set(selection);
  const oneFile = !everyPage && combine;

  const preview = limitPreviewPages(pages);
  const { thumbnails, failedPages } = usePdfThumbnails({ file, pageNumbers: pages });

  const open = (next: File | null) => {
    setFile(next);
    setRange(null);
    task.reset();
  };

  const toggle = (page: number) => {
    const next = selected.has(page) ? pages.filter((p) => selected.has(p) && p !== page)
      : pages.filter((p) => selected.has(p) || p === page);
    setRange(formatPageRange(next));
  };

  const split = () => {
    if (!file || !selection) return;
    void task.run(
      ({ signal, report }) => (oneFile ? splitIntoOneFile : splitIntoSinglePages)(file, selection, {
        signal,
        onProgress: report,
      }),
      { label: t(everyPage ? 'split.splittingPages' : 'split.extractingPages'), failure: t('split.failedSplit') },
    );
  };

  const download = async (parts: SplitPart[]) => {
    if (parts.length === 1) downloadBlob(parts[0].blob, parts[0].fileName);
    else downloadBlob(await zipFiles(parts), renamePdf(file?.name ?? 'pages', '_split.zip'));
  };

  const fileWord = (amount: number) => t(amount === 1 ? 'split.fileSingular' : 'split.filePlural');
  const outcome = () => {
    if (oneFile) return t('split.infoMerged');
    const amount = selection?.length ?? 0;
    return t(everyPage ? 'split.infoAll' : 'split.infoSeparate', { count: amount, file: fileWord(amount) });
  };

  const parts = task.result;
  return (
    <ToolPage>
      {!task.busy && !parts && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('split.title')}
          description={t('split.subtitle')}
          clearLabel={t('split.newFile')}
          pageCount={count}
          readError={failed && t('split.failedRead')}
        />
      )}
      {loading && <Spinner label={t('split.loadingPages')} />}

      {count !== null && !task.busy && !parts && (
        <Panel>
          <Choices
            label={t('split.extractMode')}
            value={everyPage ? 'all' : 'some'}
            options={[
              { value: 'some', label: t('split.selectPages') },
              { value: 'all', label: t('split.extractAllPages') },
            ]}
            onChange={(mode) => setEveryPage(mode === 'all')}
          />

          {!everyPage && (
            <>
              <Field label={t('split.pagesToExtract')}>
                <input
                  value={rangeText}
                  onChange={(event) => setRange(event.target.value)}
                  placeholder={t('split.pagesToExtractPlaceholder')}
                  aria-invalid={!selection}
                  className={inputClass}
                />
                {!selection && (
                  <span role="alert" className="font-medium text-destructive">
                    {t('split.errorOutOfBounds', { total: count })}
                  </span>
                )}
              </Field>
              <Checkbox label={t('split.mergeCheckbox')} checked={combine} onChange={setCombine} />
            </>
          )}

          <PageGrid>
            {preview.previewPages.map((page) => (
              <PageTile
                key={page}
                label={t('extractPages.pageLabel', { num: page })}
                image={thumbnails[page]}
                failed={failedPages.has(page)}
                highlight={selected.has(page) ? 'selected' : null}
                onClick={everyPage ? undefined : () => toggle(page)}
              />
            ))}
          </PageGrid>
          {preview.isCapped && (
            <p className="text-muted-foreground">{t('split.showingFirst', { count: preview.previewPages.length })}</p>
          )}

          {selection && <p className="font-medium">{outcome()}</p>}
          <Button size="lg" onClick={split} disabled={!selection} className={primaryActionClass}>
            {t('split.splitBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('split.failedSplit')} />

      {parts && (
        <ResultPanel
          title={t('split.splitComplete')}
          description={t('split.createdFiles', {
            count: parts.length,
            file: fileWord(parts.length),
            total: parts.reduce((sum, part) => sum + part.pages.length, 0),
          })}
          downloadLabel={t(parts.length === 1 ? 'split.downloadResult' : 'split.downloadAllZip')}
          onDownload={() => void download(parts)}
          restartLabel={t('split.newFile')}
          onRestart={() => open(null)}
        >
          {parts.length > 1 && (
            <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-xl border-2 border-border">
              {parts.map((part) => (
                <li key={part.fileName} className="flex items-center gap-4 px-4 py-2">
                  <span className="min-w-0 flex-1 truncate font-medium">{part.fileName}</span>
                  <span className="text-muted-foreground tabular-nums">{formatBytes(part.blob.size)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${t('split.downloadResult')} ${part.fileName}`}
                    onClick={() => downloadBlob(part.blob, part.fileName)}
                  >
                    <Download />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </ResultPanel>
      )}
    </ToolPage>
  );
}
