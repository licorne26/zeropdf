import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Choices, Field, Panel } from '../components/tool/controls';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { inputClass, primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { useToolTask } from '../hooks/useToolTask';
import { addPageNumbers, type NumberPosition, type PageNumberOptions } from '../lib/pdf-page-numbers';
import { downloadBlob, renamePdf } from '../lib/shared';

/** Translation key for each position, in reading order. */
const POSITION_KEYS: Record<NumberPosition, string> = {
  'top-left': 'topLeft',
  'top-center': 'topCenter',
  'top-right': 'topRight',
  'bottom-left': 'bottomLeft',
  'bottom-center': 'bottomCenter',
  'bottom-right': 'bottomRight',
};

const DEFAULTS: PageNumberOptions = {
  position: 'bottom-center',
  format: 'numeric',
  fontSize: 12,
  startFrom: 1,
  margin: 30,
};

const NUMBER_FIELDS = [
  { name: 'startFrom', label: 'addPageNumbers.startingNumber', min: 0, max: 99999 },
  { name: 'fontSize', label: 'addPageNumbers.fontSize', min: 6, max: 72 },
  { name: 'margin', label: 'addPageNumbers.margin', min: 0, max: 200 },
] as const;

export default function AddPageNumbersPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [options, setOptions] = useState(DEFAULTS);
  const task = useToolTask<Blob>();

  const change = (part: Partial<PageNumberOptions>) => setOptions((current) => ({ ...current, ...part }));
  const positionName = (position: NumberPosition) =>
    t(`addPageNumbers.positionOptions.${POSITION_KEYS[position]}`);

  const open = (next: File | null) => {
    setFile(next);
    task.reset();
  };

  const apply = () => file && void task.run(
    () => addPageNumbers(file, options),
    { label: t('addPageNumbers.processing'), failure: t('addPageNumbers.failedAdd') },
  );

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('addPageNumbers.title')}
          description={t('addPageNumbers.subtitle')}
          clearLabel={t('addPageNumbers.newFile')}
        />
      )}

      {file && !task.busy && !task.result && (
        <Panel>
          <Choices
            label={t('addPageNumbers.position')}
            value={options.position}
            options={(Object.keys(POSITION_KEYS) as NumberPosition[]).map((value) => ({
              value,
              label: positionName(value),
            }))}
            onChange={(position) => change({ position })}
            className="grid grid-cols-3"
          />
          <Choices
            label={t('addPageNumbers.format')}
            value={options.format}
            options={[
              { value: 'numeric', label: t('addPageNumbers.formats.numeric') },
              { value: 'roman', label: t('addPageNumbers.formats.roman') },
              { value: 'page-of', label: t('addPageNumbers.formats.pageOfN') },
            ]}
            onChange={(format) => change({ format })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {NUMBER_FIELDS.map(({ name, label, min, max }) => (
              <Field key={name} label={t(label)}>
                <input
                  type="number"
                  min={min}
                  max={max}
                  value={options[name]}
                  onChange={(event) => {
                    const value = event.target.valueAsNumber;
                    change({ [name]: Number.isNaN(value) ? min : Math.min(max, Math.max(min, Math.round(value))) });
                  }}
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
          <Button size="lg" onClick={apply} className={primaryActionClass}>{t('addPageNumbers.applyBtn')}</Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('addPageNumbers.failedAdd')} />

      {file && task.result && (
        <ResultPanel
          title={t('addPageNumbers.pageNumbersAdded')}
          description={t('addPageNumbers.addedInfo', { position: positionName(options.position) })}
          downloadLabel={t('addPageNumbers.downloadPdf')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_numbered.pdf'))}
          restartLabel={t('addPageNumbers.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
