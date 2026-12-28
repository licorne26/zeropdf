import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TOOL_CATALOG } from '../tool-catalog';

/** Every tool as a card, grouped by category. */
export default function ToolDirectory() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4">
      {TOOL_CATALOG.map(({ category, tools }) => (
        <section key={category}>
          <h2 className="mb-4 text-2xl font-black">{t(`home.categories.${category}`)}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {tools.map(({ path, key, icon: Icon }) => (
              <li key={path}>
                <Link
                  to={path}
                  className="flex h-full flex-col gap-2 rounded-xl border-2 border-border bg-card p-4 transition hover:-translate-y-1 hover:border-foreground/40 hover:shadow-md"
                >
                  <Icon className="mb-1 size-7" aria-hidden />
                  <h3 className="font-black">{t(`home.tools.${key}`)}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{t(`home.tools.${key}Desc`)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
