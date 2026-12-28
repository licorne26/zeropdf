import { useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Checkbox, Panel, Spinner } from '../components/tool/controls';
import PageStepper from '../components/tool/PageStepper';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { usePdfPageImage } from '../hooks/usePdfPageImage';
import { useToolTask } from '../hooks/useToolTask';
import { cropPdf, type CropZone } from '../lib/pdf-crop';
import { downloadBlob, formatBytes, renamePdf } from '../lib/shared';

/** Smaller selections, in percent of the page, are treated as accidental clicks. */
const SMALLEST_ZONE = 2;

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

export default function CropPdfPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [page, setPage] = useState(1);
  const [zones, setZones] = useState<Record<number, CropZone>>({});
  /** Used instead of `zones` while one selection applies to the whole document. */
  const [shared, setShared] = useState<CropZone | null>(null);
  const [everyPage, setEveryPage] = useState(false);
  const task = useToolTask<Blob>();
  const { count, failed, loading } = usePageCount(file);
  const { dataUrl } = usePdfPageImage({ file: count ? file : null, pageNumber: page, scale: 1.5 });

  const zone = everyPage ? shared : zones[page] ?? null;
  const setZone = (next: CropZone | null) => {
    if (everyPage) setShared(next);
    else {
      setZones((current) => {
        const others = { ...current };
        delete others[page];
        return next ? { ...others, [page]: next } : others;
      });
    }
  };

  const open = (next: File | null) => {
    setFile(next);
    setPage(1);
    setZones({});
    setShared(null);
    setEveryPage(false);
    task.reset();
  };

  const switchScope = (toEveryPage: boolean) => {
    // The visible selection stays; everything that is out of sight is dropped.
    setShared(toEveryPage ? zone : null);
    setZones(!toEveryPage && zone ? { [page]: zone } : {});
    setEveryPage(toEveryPage);
  };

  const crop = () => file && void task.run(
    ({ report }) => cropPdf(file, {
      zones,
      applyToAll: everyPage,
      activeZone: zone,
      onProgress: ({ completed, totalJobs, pageNumber, totalPages }) => report(
        (completed / totalJobs) * 80,
        t('cropPdf.croppingPage', { current: pageNumber, total: totalPages }),
      ),
    }),
    { label: t('cropPdf.readingDocument'), failure: t('cropPdf.failedCrop') },
  );

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('cropPdf.title')}
          description={t('cropPdf.subtitle')}
          clearLabel={t('cropPdf.newFile')}
          pageCount={count}
          readError={failed && t('cropPdf.failedRead')}
        />
      )}
      {loading && <Spinner label={t('cropPdf.readingDocument')} />}

      {count !== null && !task.busy && !task.result && (
        <Panel>
          <PageStepper page={page} count={count} onChange={setPage} />
          {dataUrl ? <CropSelector image={dataUrl} zone={zone} onChange={setZone} /> : <Spinner />}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <Checkbox label={t('cropPdf.applyToAll')} checked={everyPage} onChange={switchScope} />
            <div className="flex items-center gap-3">
              {zone && (
                <span className="text-muted-foreground tabular-nums">
                  {Math.round(zone.w)}% × {Math.round(zone.h)}%
                </span>
              )}
              <Button variant="outline" onClick={() => setZone(null)} disabled={!zone}>{t('removePages.clear')}</Button>
            </div>
          </div>
          <Button
            size="lg"
            onClick={crop}
            disabled={everyPage ? !shared : Object.keys(zones).length === 0}
            className={primaryActionClass}
          >
            {t('cropPdf.cropBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('cropPdf.failedCrop')} />

      {file && task.result && (
        <ResultPanel
          title={t('cropPdf.complete')}
          description={formatBytes(task.result.size)}
          downloadLabel={t('cropPdf.download')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_cropped.pdf'))}
          restartLabel={t('cropPdf.newFile')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}

interface CropSelectorProps {
  image: string;
  zone: CropZone | null;
  onChange: (zone: CropZone | null) => void;
}

/** Page preview on which a rectangle can be drawn and moved around. */
function CropSelector({ image, zone, onChange }: CropSelectorProps) {
  const { t } = useTranslation();
  /** Where the drag began, and the zone being moved if it began inside one. */
  const drag = useRef<{ x: number; y: number; moving: CropZone | null } | null>(null);

  const locate = (event: PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: clamp(((event.clientX - bounds.left) / bounds.width) * 100, 100),
      y: clamp(((event.clientY - bounds.top) / bounds.height) * 100, 100),
    };
  };

  const start = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = locate(event);
    const inside = zone
      && point.x >= zone.x && point.x <= zone.x + zone.w
      && point.y >= zone.y && point.y <= zone.y + zone.h;
    drag.current = { ...point, moving: inside ? zone : null };
  };

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    const { x, y, moving } = drag.current;
    const point = locate(event);
    onChange(moving
      ? {
        ...moving,
        x: clamp(moving.x + point.x - x, 100 - moving.w),
        y: clamp(moving.y + point.y - y, 100 - moving.h),
      }
      : { x: Math.min(x, point.x), y: Math.min(y, point.y), w: Math.abs(point.x - x), h: Math.abs(point.y - y) });
  };

  const stop = () => {
    if (drag.current && zone && (zone.w < SMALLEST_ZONE || zone.h < SMALLEST_ZONE)) onChange(null);
    drag.current = null;
  };

  return (
    <div
      onPointerDown={start}
      onPointerMove={follow}
      onPointerUp={stop}
      onPointerCancel={stop}
      className="relative cursor-crosshair touch-none overflow-hidden rounded-xl border-2 border-border select-none"
    >
      <img src={image} alt="" draggable={false} className="pointer-events-none block w-full" />
      {zone ? (
        // The huge shadow darkens everything outside the selection.
        <div
          className="absolute cursor-move border-2 border-green-500 shadow-[0_0_0_100vmax_rgb(0_0_0/0.5)]"
          style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.w}%`, height: `${zone.h}%` }}
        />
      ) : (
        <p className="pointer-events-none absolute inset-0 m-auto size-fit rounded-xl bg-black/70 px-4 py-2 font-bold text-white">
          {t('cropPdf.drawHint')}
        </p>
      )}
    </div>
  );
}
