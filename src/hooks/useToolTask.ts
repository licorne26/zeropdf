import { useCallback, useEffect, useRef, useState } from 'react';
import { isProcessingCancelled } from '../lib/cancellation.ts';

export interface TaskContext {
  signal: AbortSignal;
  report: (percent: number, label?: string) => void;
}

interface TaskState<T> {
  busy: boolean;
  percent: number;
  label: string;
  result: T | null;
  error: string | null;
}

export interface ToolTask<T> extends TaskState<T> {
  /**
   * Runs one job. `label` is shown until the job reports something better and
   * `failure` when it throws something that is not an Error.
   */
  run: (job: (context: TaskContext) => Promise<T>, texts: { label: string; failure: string }) => Promise<void>;
  cancel: () => void;
  /** Cancels whatever is running and forgets results and errors. */
  reset: () => void;
  dismissError: () => void;
}

const IDLE: TaskState<never> = { busy: false, percent: 0, label: '', result: null, error: null };

/** Lifecycle shared by every tool: one job at a time, cancellable, with progress. */
export function useToolTask<T>(): ToolTask<T> {
  const [state, setState] = useState<TaskState<T>>(IDLE);
  const active = useRef<AbortController | null>(null);

  const run = useCallback<ToolTask<T>['run']>(async (job, { label, failure }) => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;

    // Once a newer job or a reset took over, this one must not touch the state any more.
    const update = (change: Partial<TaskState<T>>) => {
      if (active.current === controller) setState((previous) => ({ ...previous, ...change }));
    };

    setState({ ...IDLE, busy: true, label });
    try {
      const result = await job({
        signal: controller.signal,
        report: (percent, nextLabel) => update(nextLabel === undefined ? { percent } : { percent, label: nextLabel }),
      });
      update(controller.signal.aborted ? IDLE : { busy: false, percent: 100, result });
    } catch (error) {
      if (isProcessingCancelled(error)) update(IDLE);
      else update({ ...IDLE, error: error instanceof Error && error.message ? error.message : failure });
    }
  }, []);

  const cancel = useCallback(() => active.current?.abort(), []);

  const reset = useCallback(() => {
    active.current?.abort();
    active.current = null;
    setState(IDLE);
  }, []);

  const dismissError = useCallback(() => setState((previous) => ({ ...previous, error: null })), []);

  useEffect(() => () => {
    active.current?.abort();
    active.current = null;
  }, []);

  return { ...state, run, cancel, reset, dismissError };
}
