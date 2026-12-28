import { Link } from 'react-router-dom';
import type { SeoRoute } from '../seo/routes.ts';

interface ToolGuideProps {
  route: SeoRoute;
}

/**
 * Short how-to and FAQ shown under a tool. The same copy feeds the HowTo and
 * FAQPage structured data, so what search engines read is what visitors see.
 */
export default function ToolGuide({ route }: ToolGuideProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-4" aria-label={route.h1}>
      <div className="border-t-2 border-border pt-10">
        <h2 className="mb-3 text-2xl font-black">{route.h1}</h2>
        <p className="mb-8 leading-relaxed text-muted-foreground">{route.intro}</p>

        {route.steps && (
          <>
            <h3 className="mb-3 text-lg font-black">How it works</h3>
            <ol className="mb-8 list-decimal space-y-2 pl-6 leading-relaxed text-muted-foreground">
              {route.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        )}

        {route.faqs && (
          <>
            <h3 className="mb-3 text-lg font-black">Questions</h3>
            <dl className="space-y-5">
              {route.faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-bold">{faq.question}</dt>
                  <dd className="mt-1 leading-relaxed text-muted-foreground">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        <p className="mt-8 text-sm text-muted-foreground">
          <Link to="/security" className="font-bold underline">
            How ZeroPDF keeps files on your device
          </Link>
          {' · '}
          <Link to="/tools" className="font-bold underline">
            All PDF tools
          </Link>
        </p>
      </div>
    </section>
  );
}
