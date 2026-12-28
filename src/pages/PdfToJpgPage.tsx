import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BlobImage from '../components/tool/BlobImage';
import { Choices, Panel, Spinner } from '../components/tool/controls';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { useToolTask } from '../hooks/useToolTask';
import { exportPagesAsImages, type ImageExportOptions } from '../lib/pdf-to-images';
import { downloadBlob, formatBytes, renamePdf, zipFiles, type NamedBlob } from '../lib/shared';

const RESOLUTIONS = [72, 150, 300].map((value) => ({ value, label: `${value}` }));

export default function PdfToJpgPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<ImageExportOptions['type']>('image/jpeg');
  const [dpi, setDpi] = useState(150);
  const [quality, setQuality] = useState(0.92);
  const task = useToolTask<NamedBlob[]>();
  const { count, failed, loading } = usePageCount(file);
  const images = task.result;

  const open = (next: File | null) => {
    setFile(next);
    task.reset();
  };

  const convert = () => file && void task.run(
    ({ signal, report }) => exportPagesAsImages(file, {
      type, dpi, quality, signal,
      onPage: (done, total) => report(
        (done / total) * 100,
        t('pdfToJpg.convertingPage', { current: Math.min(done + 1, total), total }),
      ),
    }),
    { label: t('pdfToJpg.processing'), failure: t('pdfToJpg.failedConvert') },
  );

  const download = async (files: NamedBlob[]) => {
    if (files.length === 1) downloadBlob(files[0].blob, files[0].fileName);
    else downloadBlob(await zipFiles(files), renamePdf(file?.name ?? 'pdf', '_images.zip'));
  };

  return (
    <ToolPage>
      {!task.busy && !images && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('pdfToJpg.title')}
          description={t('pdfToJpg.subtitle')}
          clearLabel={t('pdfToJpg.newFile')}
          pageCount={count}
          readError={failed && t('pdfToJpg.failedRead')}
        />
      )}
      {loading && <Spinner label={t('pdfToJpg.loading')} />}

      {count !== null && !task.busy && !images && (
        <Panel>
          <Choices
            label={t('pdfToJpg.format')}
            value={type}
            options={[
              { value: 'image/jpeg', label: t('pdfToJpg.jpg') },
              { value: 'image/png', label: t('pdfToJpg.png') },
            ]}
            onChange={setType}
          />
          <Choices label={t('pdfToJpg.dpi')} value={dpi} options={RESOLUTIONS} onChange={setDpi} />
          {type === 'image/jpeg' && (
            <Choices
              label={t('pdfToJpg.quality')}
              value={quality}
              options={[
                { value: 0.5, label: t('pdfToJpg.low') },
                { value: 0.75, label: t('pdfToJpg.medium') },
                { value: 0.92, label: t('pdfToJpg.high') },
              ]}
              onChange={setQuality}
            />
          )}
          <Button size="lg" onClick={convert} className={primaryActionClass}>
            {t(type === 'image/png' ? 'pdfToJpg.convertPng' : 'pdfToJpg.convertJpg')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('pdfToJpg.failedConvert')} />

      {images && (
        <ResultPanel
          title={t('pdfToJpg.complete')}
          description={t('pdfToJpg.imageCount', {
            count: images.length,
            size: formatBytes(images.reduce((sum, { blob }) => sum + blob.size, 0)),
          })}
          downloadLabel={t(images.length === 1 ? 'pdfToJpg.downloadImage' : 'pdfToJpg.downloadAllZip')}
          onDownload={() => void download(images)}
          restartLabel={t('pdfToJpg.processAnother')}
          onRestart={() => open(null)}
        >
          <ul className="grid max-h-[36rem] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {images.map(({ fileName, blob }, index) => (
              <li key={fileName}>
                <button
                  type="button"
                  onClick={() => downloadBlob(blob, fileName)}
                  title={t('pdfToJpg.downloadImage')}
                  className="w-full cursor-pointer overflow-hidden rounded-lg border-2 border-border bg-muted hover:border-foreground/50"
                >
                  <BlobImage
                    blob={blob}
                    alt={t('pdfToJpg.pageLabel', { num: index + 1 })}
                    className="aspect-3/4 w-full object-contain"
                  />
                  <span className="block bg-card py-1 text-xs font-bold">
                    {t('pdfToJpg.pageInfo', { num: index + 1, size: formatBytes(blob.size) })}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </ResultPanel>
      )}
    </ToolPage>
  );
}
