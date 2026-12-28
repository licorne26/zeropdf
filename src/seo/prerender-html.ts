/**
 * Pure HTML/text builders for the build-time prerender step
 * (`scripts/prerender.ts`). Kept free of file-system access so they can be
 * covered by the Node test suite.
 */
import { buildHead } from './head.ts';
import {
  ALL_ROUTES,
  canonicalUrl,
  COMPARE_ROUTES,
  HOME_ROUTE,
  PAGE_ROUTES,
  SITE_NAME,
  SITE_URL,
  TOOL_ROUTES,
} from './routes.ts';
import type { CompareRoute, SeoFaq, SeoRoute } from './routes.ts';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Serializes JSON-LD so it cannot close the surrounding script element. */
function jsonLdScript(path: string, block: Record<string, unknown>): string {
  const json = JSON.stringify(block).replace(/</g, '\\u003c');
  return `<script type="application/ld+json" data-seo-jsonld="${escapeHtml(path)}">${json}</script>`;
}

function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) {
    throw new Error(`prerender: index.html no longer matches ${pattern}`);
  }
  return html.replace(pattern, () => replacement);
}

function linkList(routes: SeoRoute[], withDescription: boolean): string {
  const items = routes.map((route) => {
    const link = `<a href="${escapeHtml(route.path)}">${escapeHtml(route.name)}</a>`;
    return withDescription ? `<li>${link}: ${escapeHtml(route.intro)}</li>` : `<li>${link}</li>`;
  });
  return `<ul>${items.join('')}</ul>`;
}

function faqHtml(faqs: SeoFaq[]): string {
  const items = faqs.map(
    (faq) => `<dt><strong>${escapeHtml(faq.question)}</strong></dt><dd>${escapeHtml(faq.answer)}</dd>`,
  );
  return `<h2>Questions</h2><dl>${items.join('')}</dl>`;
}

function compareHtml(route: CompareRoute): string {
  const rows = route.rows.map(
    (row) =>
      `<tr><th scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(row.zeropdf)}</td><td>${escapeHtml(row.competitor)}</td></tr>`,
  );
  const list = (items: string[]) => `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
  const sources = route.sources.map(
    (source) => `<li><a href="${escapeHtml(source.url)}" rel="nofollow noopener">${escapeHtml(source.label)}</a></li>`,
  );
  return [
    `<table><thead><tr><th></th><th>${SITE_NAME}</th><th>${escapeHtml(route.competitor)}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`,
    `<h2>Choose ${SITE_NAME} if</h2>${list(route.chooseZeropdf)}`,
    `<h2>Choose ${escapeHtml(route.competitor)} if</h2>${list(route.chooseCompetitor)}`,
    `<h2>Sources</h2><p>${escapeHtml(route.competitor)} facts were checked on ${route.checkedOn} and can change.</p><ul>${sources.join('')}</ul>`,
  ].join('');
}

/**
 * Static content placed inside `#root`. React replaces it when the app
 * mounts; crawlers and AI fetchers that do not run JavaScript read it as is.
 */
export function renderBody(route: SeoRoute, extraFaqs: SeoFaq[] = []): string {
  const parts: string[] = [
    `<p><a href="/"><strong>${SITE_NAME}</strong></a></p>`,
    `<h1>${escapeHtml(route.h1)}</h1>`,
    `<p>${escapeHtml(route.intro)}</p>`,
  ];

  if (route.steps?.length) {
    parts.push(`<h2>How it works</h2><ol>${route.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>`);
  }
  if (route.kind === 'compare') parts.push(compareHtml(route as CompareRoute));

  const faqs = [...(route.faqs ?? []), ...extraFaqs];
  if (faqs.length) parts.push(faqHtml(faqs));

  const showToolDescriptions = route.kind === 'home' || route.path === '/tools';
  parts.push(`<h2>PDF tools</h2>${linkList(TOOL_ROUTES, showToolDescriptions)}`);
  parts.push(`<h2>More</h2>${linkList([...PAGE_ROUTES, ...COMPARE_ROUTES], false)}`);

  return `<div style="max-width:48rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,sans-serif;line-height:1.6">${parts.join('')}</div>`;
}

export function renderRouteHtml(template: string, route: SeoRoute, extraFaqs: SeoFaq[] = []): string {
  const head = buildHead(route);
  const title = escapeHtml(head.title);
  const description = escapeHtml(head.description);
  const canonical = escapeHtml(head.canonical);

  const jsonLd = [...head.jsonLd];
  if (extraFaqs.length) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: extraFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  let html = template;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = replaceOnce(html, /<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`);
  html = replaceOnce(html, /<meta name="robots" content="[^"]*"\s*\/>/, `<meta name="robots" content="${head.robots}" />`);
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`);
  html = replaceOnce(html, /<meta property="og:type" content="[^"]*"\s*\/>/, `<meta property="og:type" content="${head.ogType}" />`);
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`);
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${title}" />`);
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${description}" />`);
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${title}" />`);
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${description}" />`);
  html = replaceOnce(html, /<\/head>/, `${jsonLd.map((block) => jsonLdScript(route.path, block)).join('\n')}\n</head>`);
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${renderBody(route, extraFaqs)}</div>`);
  return html;
}

export function renderSitemap(lastModified: string): string {
  const urls = ALL_ROUTES.filter((route) => route.indexable !== false).map(
    (route) => `  <url><loc>${canonicalUrl(route.path)}</loc><lastmod>${lastModified}</lastmod></url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function renderLlmsTxt(): string {
  const tools = TOOL_ROUTES.map((route) => `- [${route.name}](${canonicalUrl(route.path)}): ${route.intro}`);
  const pages = [...PAGE_ROUTES, ...COMPARE_ROUTES]
    .filter((route) => route.path !== '/sitemap')
    .map((route) => `- [${route.name}](${canonicalUrl(route.path)}): ${route.description}`);

  return `# ${SITE_NAME}

> ${HOME_ROUTE.intro}

## Key facts

- Files never leave the device. Every tool runs in the browser with WebAssembly; ${SITE_NAME} has no backend and no file uploads.
- Free. No account, no daily task limit, no watermark added to documents.
- No analytics, tracking pixels or advertising scripts.
- Works offline after the page has loaded.
- File size limit: 100 MB per file.
- Engines: MuPDF, Ghostscript and QPDF (compiled to WebAssembly), pdf-lib, LibPDF and PDF.js.
- Not offered: Office (Word, Excel, PowerPoint) conversion, OCR, AI features, e-signature requests, desktop or mobile apps.
- Interface languages: English, Chinese (Simplified), French, German, Spanish, Russian.
- Website: ${SITE_URL}/

## Tools

${tools.join('\n')}

## About and comparisons

${pages.join('\n')}
`;
}
