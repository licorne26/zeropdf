/**
 * Build-time static generation. Runs after `vite build` and writes one HTML
 * file per route into dist/ with route-specific head tags, structured data
 * and readable body content, plus sitemap.xml, llms.txt and 404.html.
 *
 * Without this step every deep link depends on a host-level SPA fallback and
 * crawlers that do not execute JavaScript see an empty page.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderLlmsTxt, renderRouteHtml, renderSitemap } from '../src/seo/prerender-html.ts';
import { ALL_ROUTES, NOT_FOUND_ROUTE } from '../src/seo/routes.ts';
import type { SeoFaq } from '../src/seo/routes.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

async function readSiteFaqs(): Promise<SeoFaq[]> {
  const locale = JSON.parse(await readFile(join(root, 'src/i18n/locales/en.json'), 'utf8')) as {
    faq: Record<string, unknown>;
  };
  return Object.values(locale.faq).filter(
    (entry): entry is SeoFaq =>
      typeof entry === 'object' && entry !== null && 'question' in entry && 'answer' in entry,
  );
}

async function write(relativePath: string, contents: string) {
  const target = join(dist, relativePath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
}

const template = await readFile(join(dist, 'index.html'), 'utf8');
const siteFaqs = await readSiteFaqs();

for (const route of ALL_ROUTES) {
  const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}.html`;
  await write(file, renderRouteHtml(template, route, route.path === '/faq' ? siteFaqs : []));
}

await write('404.html', renderRouteHtml(template, NOT_FOUND_ROUTE));
await write('sitemap.xml', renderSitemap(new Date().toISOString().slice(0, 10)));
await write('llms.txt', renderLlmsTxt());

console.log(`[prerender] wrote ${ALL_ROUTES.length} pages, 404.html, sitemap.xml and llms.txt`);
