import { Link, useLocation } from 'react-router-dom';
import { COMPARE_ROUTES, normalizePath } from '../seo/routes.ts';

export default function ComparePage() {
  const { pathname } = useLocation();
  const route = COMPARE_ROUTES.find((entry) => entry.path === normalizePath(pathname));
  if (!route) return null;

  return (
    <article className="mx-auto max-w-4xl px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="mb-4 text-5xl font-black">{route.h1}</h1>
        <p className="mx-auto max-w-2xl text-xl text-muted-foreground">{route.intro}</p>
      </header>

      <div className="mb-10 overflow-x-auto rounded-2xl border-2 border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th scope="col" className="p-3 font-black" />
              <th scope="col" className="p-3 font-black">ZeroPDF</th>
              <th scope="col" className="p-3 font-black">{route.competitor}</th>
            </tr>
          </thead>
          <tbody>
            {route.rows.map((row) => (
              <tr key={row.label} className="border-t border-border align-top">
                <th scope="row" className="p-3 font-bold">{row.label}</th>
                <td className="p-3">{row.zeropdf}</td>
                <td className="p-3 text-muted-foreground">{row.competitor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-2xl font-black">Choose ZeroPDF if</h2>
          <ul className="list-disc space-y-2 pl-6 leading-relaxed text-muted-foreground">
            {route.chooseZeropdf.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 text-2xl font-black">Choose {route.competitor} if</h2>
          <ul className="list-disc space-y-2 pl-6 leading-relaxed text-muted-foreground">
            {route.chooseCompetitor.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-black">Sources</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          {route.competitor} facts were checked on {route.checkedOn} and can change. ZeroPDF is not
          affiliated with {route.competitor}.
        </p>
        <ul className="list-disc space-y-1 pl-6 text-sm">
          {route.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noopener noreferrer nofollow" target="_blank" className="underline">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-center">
        <Link to="/tools" className="font-bold underline">
          See all ZeroPDF tools
        </Link>
      </p>
    </article>
  );
}
