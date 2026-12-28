import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import PageHeading from '../components/PageHeading';
import { COMPARE_ROUTES } from '../seo/routes.ts';
import { TOOL_CATALOG } from '../tool-catalog';

const INFO_PAGES = [
  { path: '/tools', label: 'layout.nav.tools' },
  { path: '/features', label: 'layout.nav.features' },
  { path: '/security', label: 'layout.nav.security' },
  { path: '/faq', label: 'layout.nav.faq' },
  { path: '/about', label: 'layout.footer.about' },
  { path: '/contact', label: 'layout.footer.contact' },
  { path: '/privacy', label: 'layout.footer.privacy' },
  { path: '/terms', label: 'layout.footer.terms' },
];

export default function SitemapPage() {
  const { t } = useTranslation();
  const sections = [
    ...TOOL_CATALOG.map(({ category, tools }) => ({
      heading: t(`home.categories.${category}`),
      links: tools.map(({ path, key }) => ({ path, label: t(`home.tools.${key}`) })),
    })),
    {
      heading: t('sitemap.info'),
      links: [
        ...INFO_PAGES.map(({ path, label }) => ({ path, label: t(label) })),
        ...COMPARE_ROUTES.map(({ path, name }) => ({ path, label: name })),
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <PageHeading title={t('sitemap.title')} subtitle={t('sitemap.subtitle')} />
      <div className="flex flex-col gap-10">
        {sections.map(({ heading, links }) => (
          <section key={heading}>
            <h2 className="mb-4 text-2xl font-black">{heading}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {links.map(({ path, label }) => (
                <li key={path}>
                  <Link to={path} className="block rounded-lg border-2 border-border p-3 font-bold hover:bg-muted">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
