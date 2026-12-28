import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Panel, Spinner } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { useToolTask } from '../hooks/useToolTask';
import { extractText } from '../lib/pdf-text';
import { downloadBlob, renamePdf } from '../lib/shared';

const PREVIEW_LENGTH = 3000;

export default function PdfToTextPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const task = useToolTask<string>();
  const { count, failed, loading } = usePageCount(file);
  const text = task.result;

  const open = (next: File | null) => {
    setFile(next);
    task.reset();
  };

  const extract = () => file && void task.run(
    ({ signal, report }) => extractText(file, {
      signal,
      onPage: (current, total) => report(
        ((current - 1) / total) * 100,
        t('pdfToText.extractingPage', { current, total }),
      ),
    }),
    { label: t('pdfToText.loading'), failure: t('pdfToText.failedExtract') },
  );

  return (
    <ToolPage>
      {!task.busy && text === null && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('pdfToText.title')}
          description={t('pdfToText.subtitle')}
          clearLabel={t('pdfToText.newFile')}
          pageCount={count}
          readError={failed && t('pdfToText.failedRead')}
        />
      )}
      {loading && <Spinner label={t('pdfToText.loading')} />}

      {count !== null && !task.busy && text === null && (
        <Panel>
          <Button size="lg" onClick={extract} className={primaryActionClass}>{t('pdfToText.convertBtn')}</Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('pdfToText.failedExtract')} />

      {text === '' && (
        <Notice
          tone="info"
          actions={<Button variant="outline" onClick={() => open(null)}>{t('pdfToText.newFile')}</Button>}
        >
          {t('pdfToText.noText')}
        </Notice>
      )}

      {file && text && (
        <ResultPanel
          title={t('pdfToText.complete')}
          downloadLabel={t('pdfToText.download')}
          onDownload={() => downloadBlob(
            new Blob([text], { type: 'text/plain;charset=utf-8' }),
            renamePdf(file.name, '.txt'),
          )}
          restartLabel={t('pdfToText.newFile')}
          onRestart={() => open(null)}
        >
          <pre className="max-h-64 overflow-y-auto rounded-xl border-2 border-border bg-muted p-4 whitespace-pre-wrap">
            {text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text}
          </pre>
        </ResultPanel>
      )}
    </ToolPage>
  );
}
