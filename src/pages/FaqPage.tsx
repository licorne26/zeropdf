import { useTranslation } from 'react-i18next';
import { HelpCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function FaqPage() {
  const { t } = useTranslation();

  const faqKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10'];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-black mb-4">{t('faq.title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{t('faq.subtitle')}</p>
      </div>

      <div className="space-y-6">
        {faqKeys.map((key) => (
          <Card
            key={key}
            className="border-2 border-border p-6 hover:-translate-y-1 hover:shadow-md transition-all"
          >
            <div className="flex items-start gap-4">
              <HelpCircle className="w-6 h-6 text-foreground shrink-0 mt-0.5" />
              <div>
                <h3 className="font-black text-lg mb-2">{t(`faq.${key}.question`)}</h3>
                <p className="text-muted-foreground leading-relaxed">{t(`faq.${key}.answer`)}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
