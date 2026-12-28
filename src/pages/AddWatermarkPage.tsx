import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Choices, Field, Panel, Slider, Spinner } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { inputClass, primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import WatermarkPreview from '../components/tool/WatermarkPreview';
import { Button } from '../components/ui/button';
import { usePdfPageImage } from '../hooks/usePdfPageImage';
import { useToolTask } from '../hooks/useToolTask';
import { addWatermark, toCssColor, type RgbColor, type WatermarkOptions } from '../lib/pdf-watermark';
import { downloadBlob, renamePdf } from '../lib/shared';
import { cn } from '../lib/utils';

const COLORS: Record<string, RgbColor> = {
  gray: { r: 0.5, g: 0.5, b: 0.5 },
  red: { r: 0.8, g: 0.1, b: 0.1 },
  blue: { r: 0.1, g: 0.2, b: 0.8 },
  green: { r: 0.1, g: 0.55, b: 0.2 },
  black: { r: 0, g: 0, b: 0 },
};

export default function AddWatermarkPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [options, setOptions] = useState<WatermarkOptions>(() => ({
    text: t('addWatermark.defaultText'),
    position: 'tiled',
    fontSize: 48,
    opacity: 0.15,
    rotation: -30,
    color: COLORS.gray,
    tileOffsetX: 0,
    tileOffsetY: 0,
  }));
  const task = useToolTask<Blob>();
  const page = usePdfPageImage({ file, pageNumber: 1, scale: 1.5 });

  const change = (part: Partial<WatermarkOptions>) => setOptions((current) => ({ ...current, ...part }));

  const open = (next: File | null) => {
    setFile(next);
    task.reset();
  };

  const apply = () => file && void task.run(
    () => addWatermark(file, options),
    { label: t('addWatermark.processing'), failure: t('addWatermark.failedAdd') },
  );

  const text = options.text.trim();
  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('addWatermark.title')}
          description={t('addWatermark.subtitle')}
          clearLabel={t('addWatermark.newFile')}
        />
      )}

      {file && !task.busy && !task.result && (
        <Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <Field label={t('addWatermark.watermarkText')}>
                <input
                  value={options.text}
                  onChange={(event) => change({ text: event.target.value })}
                  placeholder={t('addWatermark.textPlaceholder')}
                  className={inputClass}
                />
              </Field>
              <Choices
                label={t('addWatermark.style')}
                value={options.position}
                options={[
                  { value: 'tiled', label: t('addWatermark.tiled') },
                  { value: 'center', label: t('addWatermark.singleCenter') },
                ]}
                onChange={(position) => change({ position })}
              />
              <div role="group" aria-label={t('addWatermark.color')} className="flex gap-3">
                {Object.entries(COLORS).map(([name, color]) => (
                  <button
                    key={name}
                    type="button"
                    aria-label={t(`addWatermark.colors.${name}`)}
                    title={t(`addWatermark.colors.${name}`)}
                    aria-pressed={options.color === color}
                    onClick={() => change({ color })}
                    className={cn(
                      'size-9 cursor-pointer rounded-full ring-offset-2 ring-offset-card',
                      options.color === color && 'ring-3 ring-foreground',
                    )}
                    style={{ backgroundColor: toCssColor(color) }}
                  />
                ))}
              </div>
              <Slider
                label={t('addWatermark.fontSizeValue', { value: options.fontSize })}
                min={12} max={120} value={options.fontSize}
                onChange={(fontSize) => change({ fontSize })}
              />
              <Slider
                label={t('addWatermark.opacityValue', { percent: Math.round(options.opacity * 100) })}
                min={1} max={50} value={Math.round(options.opacity * 100)}
                onChange={(percent) => change({ opacity: percent / 100 })}
              />
              <Slider
                label={t('addWatermark.rotationValue', { angle: options.rotation })}
                min={-90} max={90} value={options.rotation}
                onChange={(rotation) => change({ rotation })}
              />
              {options.position === 'tiled' && (
                <>
                  <Slider
                    label={t('addWatermark.xPosition', { value: options.tileOffsetX })}
                    min={-500} max={500} value={options.tileOffsetX ?? 0}
                    onChange={(tileOffsetX) => change({ tileOffsetX })}
                  />
                  <Slider
                    label={t('addWatermark.yPosition', { value: options.tileOffsetY })}
                    min={-500} max={500} value={options.tileOffsetY ?? 0}
                    onChange={(tileOffsetY) => change({ tileOffsetY })}
                  />
                </>
              )}
            </div>

            <div>
              {page.isLoading && <Spinner />}
              {page.error && (
                <Notice tone="info" title={t('addWatermark.previewError')}>
                  {t('addWatermark.previewWillStillWork')}
                </Notice>
              )}
              {page.dataUrl && page.pdfWidth && page.pdfHeight && !page.isLoading && (
                <WatermarkPreview
                  image={page.dataUrl}
                  page={{ width: page.pdfWidth, height: page.pdfHeight }}
                  options={{ ...options, text }}
                />
              )}
            </div>
          </div>

          <Button size="lg" onClick={apply} disabled={!text} className={primaryActionClass}>
            {t('addWatermark.applyBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('addWatermark.failedAdd')} />

      {file && task.result && (
        <ResultPanel
          title={t('addWatermark.watermarkAdded')}
          description={t('addWatermark.addedInfo', { text })}
          downloadLabel={t('addWatermark.downloadPdf')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_watermarked.pdf'))}
          restartLabel={t('addWatermark.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
