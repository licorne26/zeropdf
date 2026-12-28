import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import BlobImage from '../components/tool/BlobImage';
import { Choices, Panel } from '../components/tool/controls';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import UploadArea from '../components/tool/UploadArea';
import { Button } from '../components/ui/button';
import { useReorder } from '../hooks/useReorder';
import { useToolTask } from '../hooks/useToolTask';
import { imagesToPdf, PAPER_SIZES, type PaperSize } from '../lib/pdf-images';
import { downloadBlob } from '../lib/shared';
import { cn } from '../lib/utils';

const PAPER_CHOICES = (Object.keys(PAPER_SIZES) as PaperSize[]).map((value) => ({
  value,
  label: PAPER_SIZES[value].label,
}));

export default function JpgToPdfPage() {
  const { t } = useTranslation();
  const [pictures, setPictures] = useState<{ id: number; file: File }[]>([]);
  const [paper, setPaper] = useState<PaperSize>('a4');
  const lastId = useRef(0);
  const task = useToolTask<Blob>();
  const { itemProps, dragged, target } = useReorder(pictures, setPictures);

  const add = (files: File[]) => {
    const added = files.map((file) => ({ id: ++lastId.current, file }));
    setPictures((current) => [...current, ...added]);
  };

  const startOver = () => {
    setPictures([]);
    task.reset();
  };

  const convert = () => void task.run(
    ({ report }) => imagesToPdf(pictures.map(({ file }) => file), paper, { onProgress: report }),
    { label: t('jpgToPdf.processing'), failure: t('jpgToPdf.failedConvert') },
  );

  const editing = !task.busy && !task.result;
  return (
    <ToolPage>
      {editing && pictures.length > 0 && (
        <Panel>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">{t('jpgToPdf.images', { count: pictures.length })}</h2>
            <Button variant="destructive" onClick={startOver}>{t('jpgToPdf.clearAll')}</Button>
          </div>

          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pictures.map(({ id, file }, index) => (
              <li
                key={id}
                {...itemProps(index)}
                className={cn(
                  'relative cursor-grab overflow-hidden rounded-lg border-2 border-border bg-muted',
                  dragged === index && 'opacity-40',
                  target === index && 'border-primary',
                )}
              >
                <BlobImage blob={file} alt={file.name} className="aspect-square w-full object-contain" />
                <p className="truncate bg-card px-2 py-1 text-xs font-bold">{index + 1}. {file.name}</p>
                <Button
                  size="icon-sm"
                  aria-label={`${t('merge.removeFile')} ${file.name}`}
                  onClick={() => setPictures(pictures.filter((picture) => picture.id !== id))}
                  className="absolute top-1 right-1"
                >
                  <X />
                </Button>
              </li>
            ))}
          </ol>

          <Choices label={t('jpgToPdf.pageSize')} value={paper} options={PAPER_CHOICES} onChange={setPaper} />
          <Button size="lg" onClick={convert} className={primaryActionClass}>{t('jpgToPdf.convertBtn')}</Button>
        </Panel>
      )}

      {editing && (
        <UploadArea
          kind="image"
          multiple
          compact={pictures.length > 0}
          title={t('jpgToPdf.title')}
          description={t('jpgToPdf.subtitle')}
          onFiles={add}
        />
      )}

      <TaskFeedback task={task} failureTitle={t('jpgToPdf.failedConvert')} />

      {task.result && (
        <ResultPanel
          title={t('jpgToPdf.pdfCreated')}
          description={t('jpgToPdf.createdInfo', { count: pictures.length })}
          downloadLabel={t('jpgToPdf.download')}
          onDownload={() => task.result && downloadBlob(task.result, 'images_to_pdf.pdf')}
          restartLabel={t('jpgToPdf.convertMore')}
          onRestart={startOver}
        />
      )}
    </ToolPage>
  );
}
