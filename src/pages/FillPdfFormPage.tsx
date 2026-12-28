import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckSquare, ChevronDown, ListChecks, Lock, PenLine, Square, Type } from 'lucide-react';
import { Checkbox, Panel, Spinner } from '../components/tool/controls';
import Notice from '../components/tool/Notice';
import PageStepper from '../components/tool/PageStepper';
import PdfPicker from '../components/tool/PdfPicker';
import ResultPanel from '../components/tool/ResultPanel';
import { primaryActionClass } from '../components/tool/styles';
import TaskFeedback from '../components/tool/TaskFeedback';
import ToolPage from '../components/tool/ToolPage';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useToolTask } from '../hooks/useToolTask';
import { fillPdfForm, getFormFields, type FillFormResult, type FormFieldInfo } from '../lib/pdf-form-filling';
import { renderPage, withPdfDocument } from '../lib/pdf-renderer';
import { downloadBlob, formatBytes, renamePdf } from '../lib/shared';

type FieldValue = string | boolean | string[];

interface PreviewPage {
  image: string;
  /** Points. */
  width: number;
  height: number;
}

interface LoadedForm {
  file: File;
  fields: FormFieldInfo[];
  pages: PreviewPage[];
  error: string | null;
}

async function renderPreview(file: File): Promise<PreviewPage[]> {
  return withPdfDocument(await file.arrayBuffer(), async (pdf) => {
    const pages: PreviewPage[] = [];
    while (pages.length < pdf.numPages) {
      const page = await pdf.getPage(pages.length + 1);
      const { width, height } = page.getViewport({ scale: 1 });
      const canvas = await renderPage(page, 1.5);
      pages.push({ image: canvas.toDataURL('image/jpeg', 0.85), width, height });
    }
    return pages;
  });
}

function initFieldValue(field: FormFieldInfo): FieldValue {
    if (field.type === 'signature' || field.type === 'button') return '';
    if (field.isReadOnly) {
        // Read-only: still store for display, but won't be submitted
        if (field.defaultValue !== undefined && field.defaultValue !== null) {
            return field.defaultValue;
        }
    }
    if (field.defaultValue !== undefined && field.defaultValue !== null && field.defaultValue !== '') {
        return field.defaultValue;
    }
    if (field.type === 'checkbox') return false;
    if (field.type === 'listbox') return [];
    return '';
}

const isEmpty = (value: FieldValue) => value === '' || (Array.isArray(value) && value.length === 0);

export default function FillPdfFormPage() {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [loaded, setLoaded] = useState<LoadedForm | null>(null);
  const [values, setValues] = useState<Record<string, FieldValue>>({});
  const [flatten, setFlatten] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const task = useToolTask<{ blob: Blob; result: FillFormResult }>();

  useEffect(() => {
    if (!file) return;
    let current = true;
    Promise.all([getFormFields(file), renderPreview(file)]).then(
      ([fields, pages]) => {
        if (!current) return;
        setValues(Object.fromEntries(fields.map((field) => [field.name, initFieldValue(field)])));
        setLoaded({ file, fields, pages, error: null });
      },
      (error: unknown) => {
        if (current) setLoaded({ file, fields: [], pages: [], error: error instanceof Error ? error.message : '' });
      },
    );
    return () => { current = false; };
  }, [file]);

  const form = loaded?.file === file ? loaded : null;
  const fields = useMemo(() => form?.fields ?? [], [form]);
  const pages = form?.pages ?? [];
  const currentPageData = pages[currentPage];
  const currentPageFields = useMemo(
    () => fields.filter((field) => field.widgets.some((widget) => widget.pageIndex === currentPage)),
    [fields, currentPage],
  );
  const groupedFields = useMemo(() => {
      const groups: { label: string; icon: React.ReactNode; items: FormFieldInfo[] }[] = [];
      const add = (label: string, icon: React.ReactNode, filter: (f: FormFieldInfo) => boolean) => {
          const items = currentPageFields.filter(filter);
          if (items.length > 0) groups.push({ label, icon, items });
      };
      add('Text Fields', <Type className="w-4 h-4" />, f => f.type === 'text' && !f.isReadOnly);
      add('Checkboxes', <CheckSquare className="w-4 h-4" />, f => f.type === 'checkbox' && !f.isReadOnly);
      add('Choice Fields', <ListChecks className="w-4 h-4" />, f =>
          (f.type === 'radio' || f.type === 'dropdown' || f.type === 'listbox') && !f.isReadOnly);
      add('Read Only', <Square className="w-4 h-4" />, f =>
          f.type === 'signature' || f.type === 'button' || f.isReadOnly);
      return groups;
  }, [currentPageFields]);

  const canFill = fields.some((field) => !field.isReadOnly && field.type !== 'signature' && field.type !== 'button');

  const setValue = (name: string, value: FieldValue) => setValues((current) => ({ ...current, [name]: value }));

  const open = (next: File | null) => {
    setFile(next);
    setLoaded(null);
    setValues({});
    setFlatten(false);
    setCurrentPage(0);
    task.reset();
  };

  const fill = () => file && void task.run(
    ({ report }) => {
      report(40);
      return fillPdfForm(
        file,
        Object.fromEntries(Object.entries(values).filter(([, value]) => !isEmpty(value))),
        fields.filter((field) => field.isReadOnly).map((field) => field.name),
        { flatten },
      );
    },
    { label: t('fillPdfForm.processing'), failure: t('fillPdfForm.failedFill') },
  );

  const editing = !task.busy && !task.result;
  const outcome = task.result?.result;
  return (
    <ToolPage>
      {editing && (
        <PdfPicker
          file={file}
          onChange={open}
          title={t('fillPdfForm.title')}
          description={t('fillPdfForm.subtitle')}
          clearLabel={t('fillPdfForm.cancel')}
          pageCount={pages.length}
          readError={form?.error != null && (form.error || t('fillPdfForm.failedRead'))}
        />
      )}
      {file && !form && <Spinner label={t('fillPdfForm.loadingFields')} />}

      {editing && form && form.error === null && fields.length === 0 && (
        <Notice tone="info" title={t('fillPdfForm.noFields')}>{t('fillPdfForm.noFieldsHint')}</Notice>
      )}

      {editing && fields.length > 0 && (
        <>
          <div className="flex flex-col lg:flex-row gap-6">
              <div className="lg:w-1/2 lg:min-w-0 shrink-0">
                  <div className="sticky top-4 bg-card rounded-2xl border-2 border-border overflow-hidden">
                      <div className="bg-muted border-b-2 border-border py-3">
                          <PageStepper page={currentPage + 1} count={pages.length} onChange={(page) => setCurrentPage(page - 1)} />
                      </div>
                      {/* Preview + highlights */}
                      {currentPageData && (
                          <div className="relative bg-muted">
                              <img src={currentPageData.image} alt={`Page ${currentPage + 1}`} className="w-full block" />
                              {currentPageFields.map(f => {
                                  const w = f.widgets.find(w => w.pageIndex === currentPage);
                                  if (!w) return null;
                                  const [x1, y1, x2, y2] = w.rect;
                                  const l = (x1 / currentPageData.width) * 100;
                                  const tp = ((currentPageData.height - y2) / currentPageData.height) * 100;
                                  const wd = ((x2 - x1) / currentPageData.width) * 100;
                                  const ht = ((y2 - y1) / currentPageData.height) * 100;
                                  if (wd <= 0 || ht <= 0) return null;

                                  const val = values[f.name];
                                  const filled = val !== '' && val !== false &&
                                      !(Array.isArray(val) && val.length === 0);

                                  return (
                                      <div
                                          key={f.name}
                                          className={`absolute border-2 pointer-events-none transition-colors ${
                                              filled ? 'border-primary bg-primary/20' : 'border-muted-foreground/40'
                                          }`}
                                          style={{ left: `${l}%`, top: `${tp}%`, width: `${wd}%`, height: `${ht}%` }}
                                          title={f.name}
                                      />
                                  );
                              })}
                          </div>
                      )}
                  </div>
              </div>

              <div className="lg:w-1/2 lg:min-w-0">
                  <Card className="rounded-2xl p-6 space-y-5 max-h-[70vh] overflow-y-auto border-2 border-border bg-card">
                      {groupedFields.map(group => (
                          <div key={group.label}>
                              <div className="flex items-center gap-2 mb-3">
                                  {group.icon}
                                  <h3 className="font-black text-sm uppercase tracking-wide text-muted-foreground">
                                      {group.label}
                                  </h3>
                                  <span className="text-xs text-muted-foreground">({group.items.length})</span>
                              </div>
                              <div className="space-y-3">
                                  {group.items.map(field => (
                                      <FormFieldRow
                                          key={field.name}
                                          field={field}
                                          value={values[field.name]}
                                          onChange={setValue}
                                      />
                                  ))}
                              </div>
                          </div>
                      ))}

                      {currentPageFields.length === 0 && (
                          <p className="text-center text-muted-foreground py-8 font-bold text-sm uppercase tracking-wide">
                              No fields on this page
                          </p>
                      )}
                  </Card>
              </div>
          </div>

          <Panel>
            <div>
              <Checkbox label={t('fillPdfForm.flattenLabel')} checked={flatten} onChange={setFlatten} />
              <p className="mt-1 pl-7 text-muted-foreground">{t('fillPdfForm.flattenNote')}</p>
            </div>
            <Button size="lg" onClick={fill} disabled={!canFill} className={primaryActionClass}>
              {t('fillPdfForm.applyBtn')}
            </Button>
          </Panel>
        </>
      )}

      <TaskFeedback task={task} failureTitle={t('fillPdfForm.failedFill')} />

      {file && task.result && outcome && (
        <ResultPanel
          title={t('fillPdfForm.complete')}
          description={`${t('fillPdfForm.resultReady', { size: formatBytes(task.result.blob.size) })} ${t('fillPdfForm.filledCount', {
            filled: outcome.filled.length,
            total: outcome.filled.length + outcome.skipped.length,
          })}`}
          downloadLabel={t('fillPdfForm.download')}
          onDownload={() => task.result && downloadBlob(task.result.blob, renamePdf(file.name, '_filled.pdf'))}
          restartLabel={t('fillPdfForm.processAnother')}
          onRestart={() => open(null)}
        />
      )}
    </ToolPage>
  );
}

function FormFieldRow({ field, value, onChange }: {
    field: FormFieldInfo;
    value: FieldValue | undefined;
    onChange: (name: string, value: FieldValue) => void;
}) {
    const label = field.name.replace(/[_]+/g, ' ').trim();
    const isRO = field.isReadOnly;
    const required = field.isRequired;
    const inputClass = 'w-full px-4 py-3 font-bold text-base border-2 border-border bg-background text-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-ring transition-shadow';

    // Read-only / Signature / Button
    if (field.type === 'signature' || field.type === 'button') {
        return (
            <div className="flex items-center gap-2 py-1">
                {field.type === 'signature'
                    ? <PenLine className="w-4 h-4 text-muted-foreground shrink-0" />
                    : <Square className="w-4 h-4 text-muted-foreground shrink-0" />}
                <span className="text-sm text-muted-foreground truncate">{label}</span>
                <span className="text-xs text-muted-foreground ml-auto shrink-0 font-bold uppercase tracking-wide">
                    {field.type === 'signature' ? 'Signature' : 'Button'}
                </span>
            </div>
        );
    }
    if (isRO) {
        const displayVal = typeof value === 'string' ? value : Array.isArray(value) ? (value as string[]).join(', ') : value ? 'Yes' : '';
        return (
            <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                    <label className="font-bold text-sm uppercase tracking-wide text-muted-foreground">{label}</label>
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Lock className="w-3 h-3" /> Read Only
                    </span>
                </div>
                <div className="font-bold text-muted-foreground bg-muted px-4 py-3 rounded-lg border-2 border-border truncate">
                    {displayVal || '(empty)'}
                </div>
            </div>
        );
    }

    // Text
    if (field.type === 'text') {
        const val = typeof value === 'string' ? value : '';
        const isMulti = field.isMultiline || val.length > 60;
        return (
            <div className="space-y-1.5">
                <label className="font-bold text-sm uppercase tracking-wide text-muted-foreground">
                    {label}{required && <span className="text-destructive ml-0.5">*</span>}
                </label>
                {isMulti ? (
                    <textarea value={val} onChange={e => onChange(field.name, e.target.value)}
                        rows={3} className={inputClass + ' resize-y'} />
                ) : (
                    <input type="text" value={val} onChange={e => onChange(field.name, e.target.value)}
                        className={inputClass} />
                )}
            </div>
        );
    }

    // Checkbox
    if (field.type === 'checkbox') {
        const checked = typeof value === 'boolean' ? value : false;
        return (
            <label className="flex items-center gap-3 cursor-pointer py-1">
                <input type="checkbox" checked={checked} onChange={e => onChange(field.name, e.target.checked)}
                    className="w-5 h-5 border-2 border-border rounded accent-primary shrink-0" />
                <span className="text-sm font-bold text-foreground">{label}</span>
            </label>
        );
    }

    // Radio group
    if (field.type === 'radio') {
        const selected = typeof value === 'string' ? value : '';
        const options = field.options || [];
        return (
            <div className="space-y-2">
                <span className="font-bold text-sm uppercase tracking-wide text-muted-foreground">{label}</span>
                <div className="flex flex-wrap gap-2">
                    {options.map(opt => (
                        <button
                            key={opt}
                            onClick={() => onChange(field.name, opt)}
                            className={`px-4 py-2 font-bold text-sm rounded-lg border-2 transition-all duration-200 ${
                                selected === opt
                                    ? 'border-foreground bg-foreground text-background'
                                    : 'border-border bg-card text-muted-foreground hover:border-foreground/40 hover:bg-muted'
                            }`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    // Dropdown
    if (field.type === 'dropdown') {
        const selected = typeof value === 'string' ? value : '';
        const options = field.options || [];
        if (options.length > 0) {
            return (
                <div className="space-y-1.5">
                    <label className="font-bold text-sm uppercase tracking-wide text-muted-foreground">{label}</label>
                    <div className="relative">
                        <select value={selected} onChange={e => onChange(field.name, e.target.value)}
                            className={inputClass + ' appearance-none cursor-pointer pr-10'}>
                            <option value="">—</option>
                            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                    </div>
                </div>
            );
        }
        // Fallback to text input
        return (
            <div className="space-y-1.5">
                <label className="font-bold text-sm uppercase tracking-wide text-muted-foreground">{label}</label>
                <input type="text" value={selected} onChange={e => onChange(field.name, e.target.value)}
                    className={inputClass} />
            </div>
        );
    }

    // Listbox (multi-select checkboxes)
    if (field.type === 'listbox') {
        const selected = Array.isArray(value) ? value : [];
        const options = field.options || [];
        return (
            <div className="space-y-2">
                <span className="font-bold text-sm uppercase tracking-wide text-muted-foreground">
                    {label}{selected.length > 0 && <span className="text-muted-foreground font-normal normal-case ml-1">({selected.length} selected)</span>}
                </span>
                <div className="max-h-40 overflow-y-auto border-2 border-border rounded-lg bg-card p-1 space-y-0.5">
                    {options.map(opt => {
                        const isSel = selected.includes(opt);
                        return (
                            <label key={opt} className={`flex items-center gap-2 px-3 py-1.5 rounded cursor-pointer transition-colors text-sm font-bold ${
                                isSel ? 'bg-muted text-foreground' : 'hover:bg-muted text-muted-foreground'
                            }`}>
                                <input type="checkbox" checked={isSel}
                                    onChange={() => {
                                        const next = isSel ? selected.filter(v => v !== opt) : [...selected, opt];
                                        onChange(field.name, next);
                                    }}
                                    className="w-4 h-4 border-2 border-border rounded accent-primary shrink-0" />
                                {opt}
                            </label>
                        );
                    })}
                </div>
            </div>
        );
    }

    return null;
}
