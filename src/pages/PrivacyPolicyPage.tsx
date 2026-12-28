import { useTranslation } from 'react-i18next';
import { Shield, Lock, Server, Cpu, Download, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

const infoIcons = [Lock, Shield, Server, Cpu, Lock];
const stepIcons = [Cpu, Cpu, Download, Trash2];

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();

  const infoKeys = [
    'infoWeCollect.items.0',
    'infoWeCollect.items.1',
    'infoWeCollect.items.2',
    'infoWeCollect.items.3',
    'infoWeCollect.items.4',
  ];

  const stepKeys = [
    'howProcessing.steps.0',
    'howProcessing.steps.1',
    'howProcessing.steps.2',
    'howProcessing.steps.3',
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="mb-12">
        <p className="text-sm text-muted-foreground font-medium mb-2">
          {t('privacy.lastUpdated')}
        </p>
        <h1 className="text-5xl font-black mb-4">{t('privacy.title')}</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {t('privacy.intro')}
        </p>
      </div>

      {/* Core Promise - Highlight Box */}
      <Card className="border-2 border-border rounded-2xl p-8 mb-12 bg-card text-card-foreground">
        <div className="flex items-start gap-4">
          <Shield className="w-8 h-8 shrink-0 mt-1 text-primary" />
          <p className="text-base leading-relaxed font-medium">
            {t('privacy.corePromise')}
          </p>
        </div>
      </Card>

      {/* 1. Information We Do NOT Collect */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.infoWeCollect.title')}</h2>
        <p className="text-muted-foreground mb-6">
          {t('privacy.infoWeCollect.intro')}
        </p>
        <div className="space-y-4">
          {infoKeys.map((key, i) => {
            const Icon = infoIcons[i];
            return (
              <div key={key} className="border-2 border-border rounded-xl p-5">
                <div className="flex items-start gap-4">
                  <Icon className="w-6 h-6 shrink-0 mt-0.5 text-foreground" />
                  <div>
                    <h3 className="font-black text-base mb-1">
                      {t(`privacy.${key}.title`)}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {t(`privacy.${key}.body`)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. How Your Files Are Processed */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.howProcessing.title')}</h2>
        <p className="text-muted-foreground mb-6">
          {t('privacy.howProcessing.intro')}
        </p>
        <div className="space-y-4">
          {stepKeys.map((key, i) => {
            const Icon = stepIcons[i];
            return (
              <div key={key} className="flex items-start gap-4 border-l-4 border-foreground pl-5 py-2">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base mb-1">
                    {t(`privacy.${key}.title`)}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {t(`privacy.${key}.body`)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Our Infrastructure */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.infrastructure.title')}</h2>
        <p className="text-muted-foreground mb-4">
          {t('privacy.infrastructure.intro')}
        </p>
        <ul className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="flex items-start gap-3 text-muted-foreground text-sm leading-relaxed">
              <Server className="w-4 h-4 shrink-0 mt-0.5 text-foreground" />
              <span>{t(`privacy.infrastructure.items.${i}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Third-Party Services */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.thirdParty.title')}</h2>
        <p className="text-muted-foreground mb-4">
          {t('privacy.thirdParty.intro')}
        </p>
        <ul className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex items-start gap-3 text-muted-foreground text-sm leading-relaxed">
              <span className="text-foreground font-black shrink-0 mt-0.5">—</span>
              <span>{t(`privacy.thirdParty.items.${i}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Children's Privacy */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.children.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('privacy.children.body')}
        </p>
      </section>

      {/* 6. Changes */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.changes.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('privacy.changes.body')}
        </p>
      </section>

      {/* 7. Contact */}
      <section className="mb-12">
        <h2 className="text-2xl font-black mb-4">{t('privacy.contact.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('privacy.contact.body')}
        </p>
      </section>
    </div>
  );
}
