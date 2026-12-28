import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Unlock } from 'lucide-react';
import { Field, Panel } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import PasswordInput from '../components/tool/PasswordInput';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { useToolTask } from '../hooks/useToolTask';
import { unlockPdf } from '../lib/pdf-security';
import { downloadBlob, renamePdf } from '../lib/shared';

export default function UnlockPdfPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const task = useToolTask<Blob>();

  const open = (next: File | null) => {
    setFile(next);
    setPassword('');
    task.reset();
  };

  const unlock = () => file && void task.run(
    ({ signal, report }) => {
      report(30);
      return unlockPdf(file, password, signal);
    },
    { label: t('unlockPdf.processing'), failure: t('unlockPdf.failedUnlock') },
  );

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('unlockPdf.title')}
          description={t('unlockPdf.subtitle')}
          clearLabel={t('unlockPdf.cancel')}
        />
      )}

      {file && !task.busy && !task.result && (
        <Panel>
          <form
            className="flex flex-col gap-6"
            onSubmit={(event) => {
              event.preventDefault();
              unlock();
            }}
          >
            <Field label={t('unlockPdf.password')}>
              <PasswordInput
                value={password}
                onChange={setPassword}
                placeholder={t('unlockPdf.passwordPlaceholder')}
                showLabel={t('unlockPdf.showPassword')}
                hideLabel={t('unlockPdf.hidePassword')}
              />
              <span className="text-muted-foreground">{t('unlockPdf.passwordHint')}</span>
            </Field>
            <p className="text-muted-foreground">{t('unlockPdf.noPasswordNote')}</p>
            <Button type="submit" size="lg" className={primaryActionClass}>
              <Unlock aria-hidden /> {t('unlockPdf.unlockBtn')}
            </Button>
          </form>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('unlockPdf.failedUnlock')} />
      {/* The worker only mentions the owner when the open password was right but not enough. */}
      {task.error?.startsWith('Owner password') && (
        <Notice tone="info">{t('unlockPdf.ownerRequiredHelp')}</Notice>
      )}

      {file && task.result && (
        <ResultPanel
          icon={Unlock}
          title={t('unlockPdf.complete')}
          description={t('unlockPdf.completeDesc')}
          downloadLabel={t('unlockPdf.download')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_unlocked.pdf'))}
          restartLabel={t('unlockPdf.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
