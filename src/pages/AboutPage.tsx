import { useTranslation } from 'react-i18next';
import { Mail, Globe, Shield, Zap, Eye } from 'lucide-react';

const missionIcons = [Shield, Zap, Eye];

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-black mb-4">{t('about.title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {t('about.subtitle')}
        </p>
      </div>

      {/* Our Story */}
      <section className="mb-16">
        <h2 className="text-2xl font-black mb-6">{t('about.story.heading')}</h2>

        {/* Founder quote — highlighted */}
        <blockquote className="bg-card text-card-foreground border-2 border-border rounded-2xl p-8 mb-8 shadow-xs">
          <p className="text-xl font-bold leading-relaxed italic">
            "{t('about.story.body1')}"
          </p>
        </blockquote>

        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>{t('about.story.body2')}</p>
          <p>{t('about.story.body3')}</p>
          <p>{t('about.story.body4')}</p>
        </div>
      </section>

      {/* Our Mission */}
      <section className="mb-16">
        <h2 className="text-2xl font-black mb-6">{t('about.mission.heading')}</h2>
        <div className="space-y-4">
          {[0, 1, 2].map((i) => {
            const Icon = missionIcons[i];
            return (
              <div key={i} className="flex items-start gap-4 border-2 border-border rounded-xl p-6 bg-card text-card-foreground">
                <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base mb-1">
                    {t(`about.mission.items.${i}.title`)}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {t(`about.mission.items.${i}.body`)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* What's Next */}
      <section className="mb-16">
        <h2 className="text-2xl font-black mb-4">{t('about.future.heading')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('about.future.body')}
        </p>
      </section>

      {/* Get in Touch */}
      <section className="border-2 border-border rounded-2xl p-8 bg-muted/50">
        <h2 className="text-2xl font-black mb-4">{t('about.contact.heading')}</h2>
        <p className="text-muted-foreground leading-relaxed mb-6">
          {t('about.contact.body')}
        </p>
        <div className="space-y-3">
          <a
            href={`mailto:${t('about.contact.email')}`}
            className="flex items-center gap-3 text-foreground font-bold hover:underline transition-all"
          >
            <Mail className="w-5 h-5" />
            {t('about.contact.email')}
          </a>
          <div className="flex items-center gap-3 text-muted-foreground">
            <Globe className="w-5 h-5" />
            {t('about.contact.website')}
          </div>
        </div>
      </section>
    </div>
  );
}
