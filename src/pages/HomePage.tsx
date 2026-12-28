import { useTranslation } from 'react-i18next';
import ToolDirectory from '../components/ToolDirectory';

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <div className="pb-16">
      <header className="mx-auto max-w-3xl py-16 text-center">
        <h1 className="mb-6 text-5xl font-black tracking-tight md:text-6xl">
          {t('home.hero.title1')}{' '}
          <mark className="inline-block -rotate-1 bg-foreground px-2 text-background">
            {t('home.hero.titleHighlight')}
          </mark>{' '}
          {t('home.hero.title2')}
        </h1>
        <p className="text-xl text-muted-foreground">{t('home.hero.subtitle')}</p>
      </header>
      <ToolDirectory />
    </div>
  );
}
