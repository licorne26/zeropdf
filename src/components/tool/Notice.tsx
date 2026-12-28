import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

const TONES = {
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
  info: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
};

interface NoticeProps {
  tone: keyof typeof TONES;
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
}

export default function Notice({ tone, title, children, actions }: NoticeProps) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-xl border-2 p-4', TONES[tone])}>
      {title && <p className="mb-1 text-lg font-bold">{title}</p>}
      <div className="text-sm font-medium">{children}</div>
      {actions && <div className="mt-3 flex gap-2">{actions}</div>}
    </div>
  );
}
