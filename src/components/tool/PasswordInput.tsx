import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';
import { inputClass } from './styles';

interface PasswordInputProps extends Omit<ComponentProps<'input'>, 'type' | 'onChange'> {
  onChange: (value: string) => void;
  showLabel: string;
  hideLabel: string;
}

export default function PasswordInput({ onChange, showLabel, hideLabel, className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClass, 'pr-12', className)}
      />
      <button
        type="button"
        aria-label={visible ? hideLabel : showLabel}
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground hover:text-foreground"
      >
        <Icon className="size-4" />
      </button>
    </div>
  );
}
