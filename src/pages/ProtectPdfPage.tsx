import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';
import { Checkbox, Field, Panel } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import PasswordInput from '../components/tool/PasswordInput';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { useToolTask } from '../hooks/useToolTask';
import { protectPdf, type ProtectPermission, type ProtectPermissions } from '../lib/pdf-security';
import { downloadBlob, renamePdf } from '../lib/shared';

const PERMISSIONS: { name: ProtectPermission; label: string }[] = [
  { name: 'printing', label: 'protectPdf.allowPrinting' },
  { name: 'printHighQuality', label: 'protectPdf.allowHighQualityPrinting' },
  { name: 'copying', label: 'protectPdf.allowCopying' },
  { name: 'modifying', label: 'protectPdf.allowModifying' },
  { name: 'annotating', label: 'protectPdf.allowAnnotating' },
  { name: 'fillingForms', label: 'protectPdf.allowFillingForms' },
  { name: 'assembling', label: 'protectPdf.allowAssembling' },
];

export default function ProtectPdfPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [openPassword, setOpenPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [allowed, setAllowed] = useState<ProtectPermissions>({ printing: true, printHighQuality: true });
  const task = useToolTask<Blob>();

  const passwords = { userPassword: openPassword.trim(), ownerPassword: ownerPassword.trim() };
  const complete = passwords.userPassword !== '' && passwords.ownerPassword !== '';

  const open = (next: File | null) => {
    setFile(next);
    task.reset();
    if (!next) {
      setOpenPassword('');
      setOwnerPassword('');
    }
  };

  const protect = () => file && void task.run(
    ({ signal, report }) => {
      report(30);
      return protectPdf(file, {
        ...passwords,
        signal,
        permissions: {
          ...allowed,
          printHighQuality: allowed.printing && allowed.printHighQuality,
          // Screen readers must always be able to read the document.
          accessibility: true,
        },
      });
    },
    { label: t('protectPdf.processing'), failure: t('protectPdf.failedProtect') },
  );

  const eyeLabels = { showLabel: t('protectPdf.showPassword'), hideLabel: t('protectPdf.hidePassword') };
  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('protectPdf.title')}
          description={t('protectPdf.subtitle')}
          clearLabel={t('protectPdf.cancel')}
        />
      )}

      {file && !task.busy && !task.result && (
        <Panel>
          <Field label={t('protectPdf.userPassword')}>
            <PasswordInput
              value={openPassword}
              onChange={setOpenPassword}
              placeholder={t('protectPdf.passwordPlaceholder')}
              {...eyeLabels}
            />
            <span className="text-muted-foreground">{t('protectPdf.userPasswordHint')}</span>
          </Field>
          <Field label={t('protectPdf.ownerPassword')}>
            <PasswordInput
              value={ownerPassword}
              onChange={setOwnerPassword}
              placeholder={t('protectPdf.ownerPasswordPlaceholder')}
              {...eyeLabels}
            />
            <span className="text-muted-foreground">{t('protectPdf.ownerPasswordHint')}</span>
          </Field>
          {complete && passwords.userPassword === passwords.ownerPassword && (
            <Notice tone="info">{t('protectPdf.samePasswordHint')}</Notice>
          )}

          <fieldset>
            <legend className="mb-3 text-base font-black">{t('protectPdf.permissions')}</legend>
            <div className="grid gap-3 md:grid-cols-2">
              {PERMISSIONS.map(({ name, label }) => (
                <Checkbox
                  key={name}
                  label={t(label)}
                  checked={allowed[name] ?? false}
                  disabled={name === 'printHighQuality' && !allowed.printing}
                  onChange={(checked) => setAllowed({ ...allowed, [name]: checked })}
                />
              ))}
            </div>
          </fieldset>

          <p className="border-t border-border pt-4 text-muted-foreground">{t('protectPdf.drmDisclaimer')}</p>
          <Button size="lg" onClick={protect} disabled={!complete} className={primaryActionClass}>
            <Lock aria-hidden /> {t('protectPdf.protectBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('protectPdf.failedProtect')} />

      {file && task.result && (
        <ResultPanel
          icon={Lock}
          title={t('protectPdf.complete')}
          description={t('protectPdf.completeDesc')}
          downloadLabel={t('protectPdf.download')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_protected.pdf'))}
          restartLabel={t('protectPdf.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
