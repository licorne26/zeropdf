import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Field, Panel, Spinner } from '../components/tool/controls';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { INITIAL_BOX, SIGNATURE_SIZE } from '../components/tool/signature';
import SignaturePad from '../components/tool/SignaturePad';
import SignaturePlacer from '../components/tool/SignaturePlacer';
import { inputClass, primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { usePageCount } from '../hooks/usePageCount';
import { usePdfPageImage } from '../hooks/usePdfPageImage';
import { useToolTask } from '../hooks/useToolTask';
import { allPages } from '../lib/page-ranges';
import { applyVisibleSignature } from '../lib/pdf-signature';
import { downloadBlob, renamePdf } from '../lib/shared';
import { heightPerWidth } from '../lib/signature-box';

export default function SignPdfPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [signature, setSignature] = useState<string | null>(null);
  const [box, setBox] = useState(INITIAL_BOX);
  const task = useToolTask<Blob>();
  const { count, failed, loading } = usePageCount(file);
  const page = usePdfPageImage({ file: count ? file : null, pageNumber, scale: 1.5 });
  const ratio = page.pdfWidth && page.pdfHeight
    ? heightPerWidth(SIGNATURE_SIZE, { width: page.pdfWidth, height: page.pdfHeight })
    : null;

  const open = (next: File | null) => {
    setFile(next);
    setPageNumber(1);
    setSignature(null);
    setBox(INITIAL_BOX);
    task.reset();
  };

  const sign = () => {
    if (!file || !signature || !ratio) return;
    void task.run(async () => {
      const picture = await (await fetch(signature)).arrayBuffer();
      return applyVisibleSignature(file, {
        pageNumber,
        signaturePng: new Uint8Array(picture),
        positionPercent: box,
        displaySize: { width: box.width, height: box.width * ratio },
        previewSize: { width: 100, height: 100 },
      });
    }, { label: t('fillAndSign.processing'), failure: t('fillAndSign.failedSign') });
  };

  return (
    <ToolPage>
      {!task.busy && !task.result && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('fillAndSign.title')}
          description={t('fillAndSign.subtitle')}
          clearLabel={t('fillAndSign.cancel')}
          pageCount={count}
          readError={failed && t('fillAndSign.failedRead')}
        />
      )}
      {loading && <Spinner label={t('fillAndSign.readingDocument')} />}

      {count !== null && !task.result && (
        // Stays mounted while signing, so the drawing is still there if something goes wrong.
        <Panel className={task.busy ? 'hidden' : undefined}>
          <SignaturePad key={`${file?.name}-${file?.lastModified}`} onChange={setSignature} />

          {count > 1 && (
            <Field label={t('fillAndSign.page')}>
              <select
                value={pageNumber}
                onChange={(event) => setPageNumber(Number(event.target.value))}
                className={inputClass}
              >
                {allPages(count).map((number) => (
                  <option key={number} value={number}>{t('fillAndSign.pageOption', { page: number })}</option>
                ))}
              </select>
            </Field>
          )}

          <p className="text-base font-bold">
            {t(signature ? 'fillAndSign.placeSignature' : 'fillAndSign.drawFirst')}
          </p>
          {page.dataUrl && ratio ? (
            <SignaturePlacer page={page.dataUrl} signature={signature} box={box} ratio={ratio} onChange={setBox} />
          ) : <Spinner />}

          <Button size="lg" onClick={sign} disabled={!signature || !ratio} className={primaryActionClass}>
            {t('fillAndSign.signBtn')}
          </Button>
        </Panel>
      )}

      <TaskFeedback task={task} failureTitle={t('fillAndSign.failedSign')} />

      {file && task.result && (
        <ResultPanel
          title={t('fillAndSign.complete')}
          description={t('fillAndSign.completeDesc', { page: pageNumber })}
          downloadLabel={t('fillAndSign.download')}
          onDownload={() => task.result && downloadBlob(task.result, renamePdf(file.name, '_signed.pdf'))}
          restartLabel={t('fillAndSign.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}
