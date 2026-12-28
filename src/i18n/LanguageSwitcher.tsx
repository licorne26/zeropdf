import { type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { US, CN, FR, DE, ES, RU } from 'country-flag-icons/react/3x2';
import { Select } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';

interface Language {
  code: string;
  nativeLabel: string;
  Flag: ComponentType<{ className?: string }>;
}

const languages: Language[] = [
  { code: 'en', nativeLabel: 'English', Flag: US },
  { code: 'zh-CN', nativeLabel: '中文(简体)', Flag: CN },
  { code: 'fr', nativeLabel: 'Français', Flag: FR },
  { code: 'de', nativeLabel: 'Deutsch', Flag: DE },
  { code: 'es', nativeLabel: 'Español', Flag: ES },
  { code: 'ru', nativeLabel: 'Русский', Flag: RU },
];

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  const handleValueChange = (value: string | null) => {
    if (value) {
      i18n.changeLanguage(value);
    }
  };

  return (
    <Select.Root value={i18n.language} onValueChange={handleValueChange}>
      <Select.Trigger
        className="flex items-center gap-1.5 h-7 rounded-lg border border-border bg-background px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[popup-open]:bg-muted data-[popup-open]:text-foreground select-none"
        aria-label={t('components.languageSwitcher.label')}
      >
        <Select.Value>
          {(value: string | null) => {
            const lang = languages.find((l) => l.code === value);
            return lang ? (
              <span className="flex items-center gap-1.5">
                <lang.Flag className="w-5 h-4 rounded-sm shrink-0" />
                <span>{lang.nativeLabel}</span>
              </span>
            ) : null;
          }}
        </Select.Value>
        <Select.Icon className="transition-transform duration-200 data-[popup-open]:rotate-180 flex items-center [&_svg]:size-3 text-muted-foreground">
          <ChevronDown />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner sideOffset={4} align="start" className="z-50">
          <Select.Popup
            className="min-w-[calc(var(--anchor-width)+0.5rem)] bg-popover text-popover-foreground rounded-xl border border-border shadow-lg overflow-hidden origin-[var(--transform-origin)] transition-[opacity,transform,scale] duration-150 data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95"
            finalFocus={() => true}
          >
            <Select.List className="p-1">
              {languages.map((lang) => (
                <Select.Item
                  key={lang.code}
                  value={lang.code}
                  className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium cursor-default select-none data-[highlighted]:bg-muted data-[disabled]:opacity-50 outline-none transition-colors"
                >
                  <Select.ItemIndicator className="flex items-center w-4 justify-center">
                    <Check className="size-3.5" />
                  </Select.ItemIndicator>
                  <lang.Flag className="w-5 h-4 rounded-sm shrink-0" />
                  <Select.ItemText>{lang.nativeLabel}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
