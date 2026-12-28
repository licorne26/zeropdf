import type { ReactNode } from 'react';
import { Check, Download, type LucideIcon } from 'lucide-react';
import { Button } from '../ui/button';
import { Panel } from './controls';

interface ResultPanelProps {
  title: string;
  icon?: LucideIcon;
  description?: string;
  children?: ReactNode;
  downloadLabel: string;
  onDownload: () => void;
  restartLabel: string;
  onRestart: () => void;
}

/** Last step of every tool: what was made, and the button to save it. */
export default function ResultPanel({
  title, description, icon: Icon = Check, children, downloadLabel, onDownload, restartLabel, onRestart,
}: ResultPanelProps) {
  return (
    <Panel className="p-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="mb-3 grid size-16 place-items-center rounded-full bg-green-500/15 text-green-600 dark:text-green-400">
          <Icon className="size-8" aria-hidden />
        </span>
        <h2 className="text-2xl font-black">{title}</h2>
        {description && <p className="text-base text-muted-foreground">{description}</p>}
      </div>
      {children}
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" onClick={onDownload} className="h-12 px-6 text-base font-bold">
          <Download aria-hidden /> {downloadLabel}
        </Button>
        <Button size="lg" variant="outline" onClick={onRestart} className="h-12 px-6 text-base font-bold">
          {restartLabel}
        </Button>
      </div>
    </Panel>
  );
}
