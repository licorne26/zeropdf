import { useId, type ComponentProps, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Card } from '../ui/card';

export function Panel({ className, ...props }: ComponentProps<typeof Card>) {
  return <Card className={cn('gap-6 rounded-2xl border-2 border-border p-6', className)} {...props} />;
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-10 text-muted-foreground">
      <LoaderCircle className="size-8 animate-spin" aria-hidden />
      {label && <span className="text-sm font-bold">{label}</span>}
    </div>
  );
}

const FIELD_LABEL = 'text-sm font-bold uppercase tracking-wide text-muted-foreground';


/** A label with exactly one form control inside. */
export function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className={FIELD_LABEL}>{label}</span>
      {children}
    </label>
  );
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export function Slider({ label, onChange, ...range }: SliderProps) {
  return (
    <Field label={label}>
      <input
        type="range"
        {...range}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="w-full accent-primary"
      />
    </Field>
  );
}

interface ChoicesProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}

/** Radio group drawn as a row of buttons. */
export function Choices<T extends string | number>({ label, value, options, onChange, className }: ChoicesProps<T>) {
  const group = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={cn(FIELD_LABEL, 'mb-2')}>{label}</legend>
      <div className={cn('flex flex-wrap gap-2', className)}>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex-1 cursor-pointer rounded-lg border-2 border-border px-4 py-2 text-center font-bold whitespace-nowrap transition-colors hover:border-foreground/40 has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name={group}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface CheckboxProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Checkbox({ label, checked, onChange, disabled }: CheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-3 font-medium has-disabled:cursor-default has-disabled:opacity-50">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 accent-primary"
      />
      {label}
    </label>
  );
}
