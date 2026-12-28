import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUp, GripVertical, X } from 'lucide-react';
import { Panel } from '../components/tool/controls';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import UploadArea from '../components/tool/UploadArea';
import { Button } from '../components/ui/button';
import { useReorder } from '../hooks/useReorder';
import { useToolTask } from '../hooks/useToolTask';
import { mergePdfs } from '../lib/pdf-merge';
import { moveItem } from '../lib/reorder';
import { downloadBlob, formatBytes } from '../lib/shared';
import { cn } from '../lib/utils';

interface Entry {
  /** The same file may be added twice, so names cannot identify a row. */
  id: number;
  file: File;
}

export default function MergePage() {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<Entry[]>([]);
  const lastId = useRef(0);
  const task = useToolTask<Blob>();
  const { itemProps, dragged, target } = useReorder(entries, setEntries);

  const add = (files: File[]) => {
    const added = files.map((file) => ({ id: ++lastId.current, file }));
    setEntries((current) => [...current, ...added]);
    task.dismissError();
  };

  const startOver = () => {
    setEntries([]);
    task.reset();
  };

  const merge = () => void task.run(
    ({ signal, report }) => mergePdfs(entries.map(({ file }) => file), { signal, onProgress: report }),
    { label: t('merge.processing'), failure: t('merge.failedMerge') },
  );

  const editing = !task.busy && !task.result;
  return (
    <ToolPage>
      {editing && entries.length > 0 && (
        <Panel>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black">{t('merge.filesToMerge', { count: entries.length })}</h2>
              <p className="text-muted-foreground">{t('merge.dragToReorder')}</p>
            </div>
            <Button variant="destructive" onClick={startOver}>{t('merge.clearAll')}</Button>
          </div>

          <ol className="flex flex-col gap-2">
            {entries.map(({ id, file }, index) => (
              <li
                key={id}
                {...itemProps(index)}
                className={cn(
                  'flex cursor-grab items-center gap-3 rounded-xl border-2 border-border bg-card p-3',
                  dragged === index && 'opacity-50',
                  target === index && 'border-primary',
                )}
              >
                <GripVertical className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                <span className="w-6 text-center font-black tabular-nums">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate font-bold">{file.name}</span>
                <span className="hidden text-muted-foreground sm:inline">{formatBytes(file.size)}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('merge.moveUp')}
                  disabled={index === 0}
                  onClick={() => setEntries(moveItem(entries, index, index - 1))}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('merge.moveDown')}
                  disabled={index === entries.length - 1}
                  onClick={() => setEntries(moveItem(entries, index, index + 1))}
                >
                  <ArrowDown />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={t('merge.removeFile')}
                  onClick={() => setEntries(entries.filter((entry) => entry.id !== id))}
                >
                  <X />
                </Button>
              </li>
            ))}
          </ol>

          {entries.length < 2 && <p className="text-muted-foreground">{t('merge.needTwoFiles')}</p>}
          <Button size="lg" onClick={merge} disabled={entries.length < 2} className={primaryActionClass}>
            {t('merge.mergeBtn')}
          </Button>
        </Panel>
      )}

      {editing && (
        <UploadArea
          multiple
          compact={entries.length > 0}
          title={t('merge.title')}
          description={t('merge.subtitle')}
          onFiles={add}
        />
      )}

      <TaskFeedback task={task} failureTitle={t('merge.failedMerge')} />

      {task.result && (
        <ResultPanel
          title={t('merge.complete')}
          description={t('merge.readyMessage', { size: formatBytes(task.result.size) })}
          downloadLabel={t('merge.download')}
          onDownload={() => task.result && downloadBlob(task.result, 'merged.pdf')}
          restartLabel={t('merge.tryAnother')}
          onRestart={startOver}
        />
      )}
    </ToolPage>
  );
}
