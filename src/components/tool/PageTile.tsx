import type { ComponentProps, ReactNode } from 'react';
import { FileX2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export function PageGrid({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6', className)} {...props} />;
}

interface PageTileProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Shown below the picture and read out for it. */
  label: string;
  image?: string;
  failed?: boolean;
  /** Clockwise preview rotation in degrees. */
  rotation?: number;
  highlight?: 'selected' | 'removed' | null;
  /** Placed on top of the picture. */
  children?: ReactNode;
}

/** Thumbnail of one page. Becomes a toggle button when it gets an `onClick`. */
export function PageTile({
  label, image, failed, rotation = 0, highlight, children, className, onClick, onKeyDown, ...props
}: PageTileProps) {
  const interactive = onClick !== undefined;
  return (
    <div
      {...props}
      onClick={onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (interactive && event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      {...(interactive && { role: 'button', tabIndex: 0, 'aria-label': label, 'aria-pressed': Boolean(highlight) })}
      className={cn(
        'relative overflow-hidden rounded-lg border-2 border-border bg-muted transition-colors select-none',
        interactive && 'cursor-pointer hover:border-foreground/50',
        highlight === 'selected' && 'border-primary ring-2 ring-primary/40',
        highlight === 'removed' && 'border-destructive ring-2 ring-destructive/40',
        className,
      )}
    >
      <div className="grid aspect-3/4 place-items-center p-1">
        {image ? (
          <img
            src={image}
            alt=""
            draggable={false}
            className={cn('max-h-full max-w-full transition-transform', highlight === 'removed' && 'opacity-40')}
            style={{ rotate: `${rotation}deg` }}
          />
        ) : failed ? (
          <FileX2 className="size-6 text-muted-foreground" aria-hidden />
        ) : (
          <div className="size-full animate-pulse rounded bg-foreground/5" />
        )}
      </div>
      <p className="truncate border-t border-border bg-card px-1 py-1 text-center text-xs font-bold">{label}</p>
      {children}
    </div>
  );
}
