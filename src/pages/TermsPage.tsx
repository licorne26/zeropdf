import { useTranslation } from 'react-i18next';
import {
  FileText, AlertTriangle, UserCheck, Copyright,
  Shield, Ban, Scale, RefreshCw, MessageCircle, Check
} from 'lucide-react';

export default function TermsPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="mb-12">
        <p className="text-sm text-muted-foreground font-medium mb-2">
          {t('terms.lastUpdated')}
        </p>
        <h1 className="text-5xl font-black mb-4">{t('terms.title')}</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {t('terms.intro')}
        </p>
      </div>

      {/* 1. Acceptance of Terms */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.acceptance.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          {t('terms.acceptance.body')}
        </p>
      </section>

      {/* 2. Description of Service */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.description.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed mb-6">
          {t('terms.description.body')}
        </p>
        <div className="bg-muted border-2 border-border rounded-xl p-6">
          <ul className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed">
                <Check className="w-4 h-4 text-foreground font-black shrink-0 mt-0.5" />
                <span>{t(`terms.description.features.${i}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. User Responsibilities */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <UserCheck className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.userResponsibilities.title')}</h2>
        </div>
        <p className="text-muted-foreground mb-4">
          {t('terms.userResponsibilities.body')}
        </p>
        <ol className="space-y-3 list-decimal list-inside">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="text-muted-foreground text-sm leading-relaxed pl-2">
              {t(`terms.userResponsibilities.items.${i}`)}
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Intellectual Property */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <Copyright className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.intellectualProperty.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed mb-4">
          {t('terms.intellectualProperty.body')}
        </p>
        <div className="bg-muted border-2 border-border rounded-xl p-5">
          <p className="text-sm leading-relaxed">
            {t('terms.intellectualProperty.userContent')}
          </p>
        </div>
      </section>

      {/* 5. Disclaimer of Warranties */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.disclaimer.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed mb-4 font-bold">
          {t('terms.disclaimer.body')}
        </p>
        <ul className="space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="flex items-start gap-3 text-muted-foreground text-sm leading-relaxed">
              <span className="text-foreground font-black shrink-0 mt-0.5">—</span>
              <span>{t(`terms.disclaimer.specificDisclaimers.${i}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Limitation of Liability */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <Ban className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.limitation.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed mb-4">
          {t('terms.limitation.body')}
        </p>
        <ul className="space-y-3 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex items-start gap-3 text-muted-foreground text-sm leading-relaxed">
              <span className="text-foreground font-black shrink-0 mt-0.5">•</span>
              <span>{t(`terms.limitation.damages.${i}`)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-4">
          <div className="bg-muted border-2 border-border rounded-xl p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t('terms.limitation.capNote')}
            </p>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t('terms.limitation.jurisdictionNote')}
          </p>
        </div>
      </section>

      {/* 7. Indemnification */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.indemnification.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          {t('terms.indemnification.body')}
        </p>
      </section>

      {/* 8. Governing Law */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <Scale className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.governingLaw.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          {t('terms.governingLaw.body')}
        </p>
      </section>

      {/* 9. Changes to Terms */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <RefreshCw className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.changes.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          {t('terms.changes.body')}
        </p>
      </section>

      {/* 10. Contact */}
      <section className="mb-12">
        <div className="flex items-center gap-3 mb-4">
          <MessageCircle className="w-7 h-7 shrink-0" />
          <h2 className="text-2xl font-black">{t('terms.contact.title')}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          {t('terms.contact.body')}
        </p>
      </section>
    </div>
  );
}
