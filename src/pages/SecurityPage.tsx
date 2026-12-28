import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Shield, Upload, Cpu, Download, Lock, Globe, Container, EyeOff,
  Check, X, ArrowRight, Ban,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const flowIcons = [Upload, Cpu, Download];
const flowSteps = ['step1', 'step2', 'step3'];

const pillarIcons = [Cpu, Lock, Container, EyeOff];
const pillarKeys = ['clientSide', 'https', 'sandbox', 'zeroData'];

export default function SecurityPage() {
  const { t } = useTranslation();

  const comparisonRows = [0, 1, 2, 3, 4, 5];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
          <Shield className="w-3.5 h-3.5" />
          {t('security.privacyBadge')}
        </div>
        <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tight">{t('security.title')}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {t('security.subtitle')}
        </p>
      </div>

      {/* How It Works — Visual Flow */}
      <section className="mb-20">
        <h2 className="text-2xl font-black text-center mb-10">{t('security.howItWorks.heading')}</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {flowSteps.map((step, i) => {
            const Icon = flowIcons[i];
            return (
              <div key={step} className="relative text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="font-black text-base mb-2">{t(`security.howItWorks.${step}.title`)}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {t(`security.howItWorks.${step}.body`)}
                </p>
                {/* Arrow connector between steps */}
                {i < 2 && (
                  <div className="hidden sm:block absolute top-7 -right-3 text-muted-foreground/30">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Pillars */}
      <section className="mb-20">
        <h2 className="text-2xl font-black text-center mb-10">{t('security.pillars.heading')}</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {pillarKeys.map((key, i) => {
            const Icon = pillarIcons[i];
            return (
              <Card
                key={key}
                className="border-2 border-border p-6 hover:-translate-y-1 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <h3 className="font-black text-base mb-1.5">{t(`security.pillars.${key}.title`)}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {t(`security.pillars.${key}.body`)}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* What We Never Do */}
      <section className="mb-20">
        <Card className="border-2 border-border bg-card p-8 md:p-10">
          <div className="flex items-center gap-3 mb-6">
            <Ban className="w-8 h-8 text-destructive" />
            <h2 className="text-2xl font-black">{t('security.never.heading')}</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <X className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <span className="text-muted-foreground text-sm leading-relaxed">
                  {t(`security.never.items.${i}`)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Comparison Table */}
      <section className="mb-20">
        <h2 className="text-2xl font-black text-center mb-8">{t('security.comparison.heading')}</h2>
        <div className="overflow-hidden border-2 border-border rounded-2xl bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted text-foreground border-b border-border">
                <th className="text-left px-6 py-3.5 font-black uppercase tracking-wider text-xs" />
                <th className="text-left px-6 py-3.5 font-black uppercase tracking-wider text-xs">
                  <Check className="w-4 h-4 inline mr-1 text-green-600 dark:text-green-400" />
                  {t('security.comparison.zeropdf')}
                </th>
                <th className="text-left px-6 py-3.5 font-black uppercase tracking-wider text-xs text-muted-foreground">
                  <X className="w-4 h-4 inline mr-1 text-destructive" />
                  {t('security.comparison.cloud')}
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((i) => (
                <tr key={i} className="border-t border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-3.5 font-bold text-muted-foreground">
                    {t(`security.comparison.rows.${i}.label`)}
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                      <span className="font-medium">{t(`security.comparison.rows.${i}.zeropdf`)}</span>
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-muted-foreground">
                    <span className="flex items-start gap-2">
                      <X className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                      <span>{t(`security.comparison.rows.${i}.cloud`)}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center">
        <div className="inline-flex items-center gap-2 bg-muted border-2 border-border rounded-full px-5 py-2 text-sm font-bold mb-6">
          <Globe className="w-4 h-4" />
          {t('security.privacyBadge')}
        </div>
        <h2 className="text-2xl font-black mb-3">{t('security.cta.heading')}</h2>
        <p className="text-muted-foreground max-w-lg mx-auto mb-6 leading-relaxed">
          {t('security.cta.body')}
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link
            to="/privacy"
            className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'gap-2 rounded-xl font-bold h-12 px-6')}
          >
            <Shield className="w-4 h-4" />
            {t('security.cta.privacy')}
          </Link>
          <Link
            to="/contact"
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2 rounded-xl font-bold h-12 px-6')}
          >
            <ArrowRight className="w-4 h-4" />
            {t('security.cta.contact')}
          </Link>
        </div>
      </section>
    </div>
  );
}
