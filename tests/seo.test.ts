import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { buildHead } from '../src/seo/head.ts';
import { renderLlmsTxt, renderRouteHtml, renderSitemap } from '../src/seo/prerender-html.ts';
import { ALL_ROUTES, COMPARE_ROUTES, findRoute, SITE_URL, TOOL_ROUTES } from '../src/seo/routes.ts';

const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8');

test('every app route has SEO metadata and every SEO route exists in the app', async () => {
  const app = await read('../src/App.tsx');
  const appPaths = [...app.matchAll(/<Route\s+path="([^"*]+)"/g)]
    .map((match) => `/${match[1]}`)
    .filter((path) => path !== '//')
    .sort();
  const seoPaths = ALL_ROUTES.map((route) => route.path).filter((path) => path !== '/').sort();
  assert.deepEqual(seoPaths, appPaths);
});

test('titles and descriptions are unique and within search-result lengths', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of ALL_ROUTES) {
    assert.ok(route.title.length <= 65, `${route.path} title is ${route.title.length} chars`);
    assert.ok(route.description.length <= 165, `${route.path} description is ${route.description.length} chars`);
    assert.ok(!titles.has(route.title), `duplicate title: ${route.title}`);
    assert.ok(!descriptions.has(route.description), `duplicate description on ${route.path}`);
    titles.add(route.title);
    descriptions.add(route.description);
  }
});

test('tool routes carry HowTo and FAQPage structured data on the canonical www host', () => {
  for (const route of TOOL_ROUTES) {
    const head = buildHead(route);
    const types = head.jsonLd.map((block) => block['@type']);
    assert.equal(head.canonical, `${SITE_URL}${route.path}`);
    assert.ok(types.includes('WebApplication'), route.path);
    assert.ok(types.includes('HowTo'), route.path);
    assert.ok(types.includes('FAQPage'), route.path);
  }
});

test('comparison pages state a check date and list sources', () => {
  for (const route of COMPARE_ROUTES) {
    assert.match(route.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(route.sources.length > 0);
  }
});

test('prerendered HTML replaces head tags and fills the root element', async () => {
  const template = await read('../index.html');
  const route = findRoute('/compress-pdf/');
  assert.ok(route);
  const html = renderRouteHtml(template, route);

  assert.match(html, /<title>Compress PDF Without Uploading/);
  assert.ok(html.includes(`<link rel="canonical" href="${SITE_URL}/compress-pdf" />`));
  assert.ok(html.includes(`<meta property="og:url" content="${SITE_URL}/compress-pdf" />`));
  assert.equal(html.match(/<h1>/g)?.length, 1);
  assert.ok(html.includes('application/ld+json'));
  assert.ok(!html.includes('<div id="root"></div>'));
  assert.ok(!html.includes('https://zeropdf.org'));
});

test('sitemap and llms.txt cover every indexable route', () => {
  const sitemap = renderSitemap('2026-11-24');
  const llms = renderLlmsTxt();
  for (const route of ALL_ROUTES) {
    const url = route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), `sitemap is missing ${route.path}`);
  }
  for (const route of TOOL_ROUTES) {
    assert.ok(llms.includes(`${SITE_URL}${route.path}`), `llms.txt is missing ${route.path}`);
  }
  assert.match(llms, /never leave the device/i);
});
