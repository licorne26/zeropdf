import { useTranslation } from 'react-i18next';
import type { ToolTask } from '../../hooks/useToolTask';
import { Button } from '../ui/button';
import { Panel } from './controls';
import Notice from './Notice';

interface TaskFeedbackProps {
  task: Pick<ToolTask<unknown>, 'busy' | 'percent' | 'label' | 'error' | 'cancel' | 'dismissError'>;
  /** Heading above the error message. */
  failureTitle: string;
}

/** Progress while a task runs, and the reason when it failed. */
export default function TaskFeedback({ task, failureTitle }: TaskFeedbackProps) {
  const { t } = useTranslation();

  if (task.busy) {
    const percent = Math.round(Math.min(100, Math.max(0, task.percent)));
    return (
      <Panel>
        <div className="flex items-baseline justify-between gap-4 text-lg font-bold">
          <span aria-live="polite">{task.label}</span>
          <span className="tabular-nums">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label={task.label}
          aria-valuenow={percent}
          className="h-4 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${percent}%` }} />
        </div>
        <Button variant="outline" onClick={task.cancel} className="self-end">
          {t('components.progressIndicator.cancel')}
        </Button>
      </Panel>
    );
  }

  if (task.error) {
    return (
      <Notice
        tone="error"
        title={failureTitle}
        actions={<Button variant="destructive" onClick={task.dismissError}>{t('components.dismiss')}</Button>}
      >
        {task.error}
      </Notice>
    );
  }

  return null;
}
