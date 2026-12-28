import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Clock, Shield, MessageCircle, HelpCircle, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function ContactPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-5xl font-black mb-4">{t('contactPage.title')}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {t('contactPage.subtitle')}
        </p>
      </div>

      {/* Email — Primary CTA */}
      <Card className="mb-12 border-2 border-border rounded-2xl p-10 text-center bg-card text-card-foreground">
        <Mail className="w-12 h-12 mx-auto mb-4 text-primary" />
        <h2 className="text-2xl font-black mb-3">{t('contactPage.email.heading')}</h2>
        <p className="text-muted-foreground mb-4 text-sm leading-relaxed max-w-md mx-auto">
          {t('contactPage.email.body')}
        </p>
        <a
          href={`mailto:${t('contactPage.email.address')}`}
          className="inline-block text-2xl font-black text-foreground hover:underline transition-all"
        >
          {t('contactPage.email.address')}
        </a>
      </Card>

      {/* Response Time + Privacy Note */}
      <div className="grid sm:grid-cols-2 gap-6 mb-12">
        <div className="border-2 border-border rounded-xl p-6 bg-card text-card-foreground">
          <Clock className="w-8 h-8 mb-3 text-foreground" />
          <h3 className="font-black text-base mb-2">{t('contactPage.response.heading')}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {t('contactPage.response.body')}
          </p>
        </div>
        <div className="border-2 border-border rounded-xl p-6 bg-card text-card-foreground">
          <Shield className="w-8 h-8 mb-3 text-foreground" />
          <h3 className="font-black text-base mb-2">{t('contactPage.privacyNote.heading')}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {t('contactPage.privacyNote.body')}
          </p>
        </div>
      </div>

      {/* Quick Links */}
      <section>
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          {t('contactPage.otherLinks.heading')}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Link
            to="/faq"
            className="group border-2 border-border rounded-xl p-5 hover:-translate-y-1 hover:shadow-md hover:border-foreground/40 bg-card text-card-foreground transition-all"
          >
            <HelpCircle className="w-6 h-6 mb-2 text-foreground" />
            <h3 className="font-black text-sm mb-1 group-hover:underline">{t('contactPage.otherLinks.faq')}</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">{t('contactPage.otherLinks.faqDesc')}</p>
          </Link>
          <Link
            to="/security"
            className="group border-2 border-border rounded-xl p-5 hover:-translate-y-1 hover:shadow-md hover:border-foreground/40 bg-card text-card-foreground transition-all"
          >
            <Shield className="w-6 h-6 mb-2 text-foreground" />
            <h3 className="font-black text-sm mb-1 group-hover:underline">{t('contactPage.otherLinks.security')}</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">{t('contactPage.otherLinks.securityDesc')}</p>
          </Link>
          <Link
            to="/about"
            className="group border-2 border-border rounded-xl p-5 hover:-translate-y-1 hover:shadow-md hover:border-foreground/40 bg-card text-card-foreground transition-all"
          >
            <BookOpen className="w-6 h-6 mb-2 text-foreground" />
            <h3 className="font-black text-sm mb-1 group-hover:underline">{t('contactPage.otherLinks.about')}</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">{t('contactPage.otherLinks.aboutDesc')}</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
