import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/button';

interface PageStepperProps {
  /** 1-based. */
  page: number;
  count: number;
  onChange: (page: number) => void;
}

export default function PageStepper({ page, count, onChange }: PageStepperProps) {
  const { t } = useTranslation();
  const steps = [
    { icon: ChevronLeft, target: page - 1 },
    { icon: ChevronRight, target: page + 1 },
  ].map(({ icon: Icon, target }) => (
    <Button
      key={target}
      variant="outline"
      size="icon-lg"
      aria-label={t('extractPages.pageLabel', { num: target })}
      disabled={target < 1 || target > count}
      onClick={() => onChange(target)}
    >
      <Icon />
    </Button>
  ));

  return (
    <div className="flex items-center justify-center gap-4">
      {steps[0]}
      <span className="min-w-20 text-center text-lg font-black tabular-nums">{page} / {count}</span>
      {steps[1]}
    </div>
  );
}
