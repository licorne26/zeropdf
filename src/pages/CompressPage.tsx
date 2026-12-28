import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, LoaderCircle } from 'lucide-react';
import { Panel, Slider } from '../components/tool/controls';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { useToolTask } from '../hooks/useToolTask';
import {
  compressPdf, getCompressionPercent, LOSSLESS_ENGINES,
  type CompressionQuality, type CompressionResult, type CompressionStage, type EngineAttempt,
} from '../lib/pdf-compression';
import { downloadBlob, formatBytes, renamePdf } from '../lib/shared';
import { cn } from '../lib/utils';

/** The visible name of each level lives below `compress` in the translations. */
const LEVELS: { quality: CompressionQuality; detail: string }[] = [
  { quality: 'extreme', detail: '72 DPI' },
  { quality: 'recommended', detail: '150 DPI' },
  { quality: 'lossless', detail: '100%' },
];

const STAGE_TEXTS: Record<CompressionStage['name'], string> = {
  preparing: 'compress.preparing',
  engine: 'compress.running',
  ranking: 'compress.ranking',
  recommended: 'compress.recommendedRunning',
  extreme: 'compress.extremeRunning',
  fallback: 'compress.optimizingLossless',
};

export default function CompressPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<CompressionQuality>('recommended');
  const [strength, setStrength] = useState(70);
  const [live, setLive] = useState<EngineAttempt[]>([]);
  const task = useToolTask<CompressionResult>();

  const open = (next: File | null) => {
    setFile(next);
    task.reset();
  };

  const compress = () => {
    if (!file) return;
    setLive([]);
    void task.run(
      ({ signal, report }) => compressPdf(file, {
        quality,
        strength,
        signal,
        onProgress: (percent, { name, ...values }) => report(percent, t(STAGE_TEXTS[name], values)),
        onAttempt: (attempt) => setLive((current) => [...current, attempt]),
      }),
      { label: t('compress.starting'), failure: t('compress.failedCompress') },
    );
  };

  const save = (blob: Blob) => file && downloadBlob(blob, renamePdf(file.name, '_compressed.pdf'));

  const { result } = task;
  const saved = file && result ? getCompressionPercent(file.size, result.best.blob.size) : 0;
  return (
    <ToolPage>
      {!task.busy && !result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('compress.title')}
          description={t('compress.subtitle')}
          clearLabel={t('compress.newFile')}
        />
      )}

      {file && !task.busy && !result && (
        <Panel>
          <fieldset>
            <legend className="mb-4 text-lg font-black">{t('compress.quality')}</legend>
            <div className="grid gap-4 md:grid-cols-3">
              {LEVELS.map((level) => (
                <label
                  key={level.quality}
                  className="flex cursor-pointer flex-col gap-2 rounded-2xl border-2 border-border p-5 transition-colors hover:border-foreground/40 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <span className="text-lg font-black">{t(`compress.${level.quality}`)}</span>
                  <span className="flex-1 text-muted-foreground">{t(`compress.${level.quality}Desc`)}</span>
                  <span className="flex items-center gap-2 border-t border-border pt-3 text-xs font-bold">
                    <input
                      type="radio"
                      name="quality"
                      checked={quality === level.quality}
                      onChange={() => setQuality(level.quality)}
                      className="size-4 accent-primary"
                    />
                    {t(`compress.${level.quality}Tag`)}
                    <span className="ml-auto text-muted-foreground">{level.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {quality === 'extreme' && (
            <div>
              <Slider
                label={`${t('compress.compressionLevel')}: ${strength}%`}
                min={1}
                max={99}
                value={strength}
                onChange={setStrength}
              />
              <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                <span>{t('compress.lowerCompression')}</span>
                <span>{t('compress.higherCompression')}</span>
              </div>
            </div>
          )}

          <Button size="lg" onClick={compress} className={primaryActionClass}>{t('compress.compressBtn')}</Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('compress.failedCompress')} />

      {task.busy && file && live.length > 0 && (
        <Panel>
          <h2 className="text-lg font-black">{t('compress.engineResults')}</h2>
          <ul className="flex flex-col gap-2">
            {LOSSLESS_ENGINES.map(({ operation, label }) => {
              const attempt = live.find((entry) => entry.operation === operation);
              return attempt ? (
                <AttemptRow key={operation} attempt={attempt} originalSize={file.size} onSave={save} />
              ) : (
                <li key={operation} className="flex items-center gap-3 rounded-xl border-2 border-border p-3 text-muted-foreground">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                  <span className="font-bold">{label}</span>
                  <span className="ml-auto">{t('compress.runningStatus')}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {file && result && (
        <ResultPanel
          title={t('compress.compressionComplete')}
          description={result.attempts.length > 1 ? t('compress.bestResult', { engine: result.best.label }) : undefined}
          downloadLabel={t('compress.downloadBest')}
          onDownload={() => save(result.best.blob)}
          restartLabel={t('compress.newFile')}
          onRestart={() => open(null)}
        >
          <dl className="grid grid-cols-2 gap-4 text-center">
            {[
              { label: t('compress.originalSize'), size: file.size },
              { label: t('compress.bestCompressedSize'), size: result.best.blob.size },
            ].map(({ label, size }) => (
              <div key={label} className="flex flex-col gap-1 rounded-xl border-2 border-border p-5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-2xl font-black tabular-nums sm:text-3xl">{formatBytes(size)}</dd>
              </div>
            ))}
          </dl>
          <p
            className={cn(
              'mx-auto w-fit rounded-full px-6 py-3 text-lg font-black',
              saved > 0
                ? 'bg-green-500/15 text-green-700 dark:text-green-400'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
            )}
          >
            {saved > 0 ? t('compress.percentSmaller', { percent: saved }) : t('compress.alreadyOptimized')}
          </p>

          {result.attempts.length > 1 && (
            <ul className="flex flex-col gap-2">
              {result.attempts.map((attempt) => (
                <AttemptRow
                  key={attempt.operation}
                  attempt={attempt}
                  originalSize={file.size}
                  onSave={save}
                  best={attempt === result.best}
                />
              ))}
            </ul>
          )}
          <Button variant="link" onClick={task.reset} className="self-center">{t('compress.tryAgain')}</Button>
        </ResultPanel>
      )}
    </ToolPage>
  );
}

interface AttemptRowProps {
  attempt: EngineAttempt;
  originalSize: number;
  onSave: (blob: Blob) => void;
  best?: boolean;
}

function AttemptRow({ attempt, originalSize, onSave, best = false }: AttemptRowProps) {
  const { t } = useTranslation();
  const { label, blob, error } = attempt;
  const percent = blob ? getCompressionPercent(originalSize, blob.size) : 0;

  return (
    <li className={cn('flex items-center gap-3 rounded-xl border-2 border-border p-3', best && 'border-primary')}>
      <div className="min-w-0 flex-1">
        <p className="font-black">{label} {best && t('compress.bestLabel')}</p>
        {blob ? (
          <p className="text-muted-foreground">
            {formatBytes(blob.size)} ({t(percent < 0 ? 'compress.percentLarger' : 'compress.percentSmaller', {
              percent: Math.abs(percent),
            })})
          </p>
        ) : (
          <p className="break-words text-destructive">{t('compress.failed', { error })}</p>
        )}
      </div>
      {blob && (
        <Button variant="outline" onClick={() => onSave(blob)}>
          <Download aria-hidden /> {t('compress.download')}
        </Button>
      )}
    </li>
  );
}
