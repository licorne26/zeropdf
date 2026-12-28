import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="mb-4 text-5xl font-black">{t('notFound.title')}</h1>
      <p className="mb-8 text-xl text-muted-foreground">{t('notFound.body')}</p>
      <Link to="/" className="font-bold underline">
        {t('notFound.home')}
      </Link>
    </div>
  );
}
