/**
 * Builds the head metadata and JSON-LD for a route. Pure functions shared by
 * the client (`useSeoHead`) and the build-time prerender script.
 */
import {
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  TOOL_ROUTES,
} from './routes.ts';
import type { CompareRoute, SeoRoute } from './routes.ts';

export interface SeoHead {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogType: string;
  image: string;
  jsonLd: Record<string, unknown>[];
}

type JsonLd = Record<string, unknown>;

function faqPage(route: SeoRoute): JsonLd | undefined {
  if (!route.faqs?.length) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: route.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

function howTo(route: SeoRoute): JsonLd | undefined {
  if (!route.steps?.length) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: route.h1,
    description: route.intro,
    step: route.steps.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      text,
    })),
  };
}

function webApplication(route: SeoRoute): JsonLd {
  const isHome = route.kind === 'home';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: isHome ? SITE_NAME : `${SITE_NAME} ${route.name}`,
    url: canonicalUrl(route.path),
    description: route.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (runs in a modern web browser)',
    browserRequirements: 'Requires JavaScript and WebAssembly',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    ...(isHome ? { featureList: TOOL_ROUTES.map((tool) => tool.name) } : {}),
  };
}

function breadcrumbs(route: SeoRoute): JsonLd | undefined {
  if (route.kind === 'home') return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: route.name, item: canonicalUrl(route.path) },
    ],
  };
}

function organization(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description: 'Free PDF tools that run in the browser and never upload files.',
  };
}

function article(route: CompareRoute): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: route.h1,
    description: route.description,
    dateModified: route.checkedOn,
    datePublished: route.checkedOn,
    mainEntityOfPage: canonicalUrl(route.path),
    author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
  };
}

export function buildHead(route: SeoRoute): SeoHead {
  const blocks: (JsonLd | undefined)[] = [];
  if (route.kind === 'home') blocks.push(organization(), webApplication(route), faqPage(route));
  if (route.kind === 'tool') blocks.push(webApplication(route), howTo(route), faqPage(route));
  if (route.kind === 'compare') blocks.push(article(route as CompareRoute));
  blocks.push(breadcrumbs(route));

  return {
    title: route.title,
    description: route.description,
    canonical: canonicalUrl(route.path),
    robots: route.indexable === false ? 'noindex, follow' : 'index, follow',
    ogType: route.kind === 'compare' ? 'article' : 'website',
    image: DEFAULT_OG_IMAGE,
    jsonLd: blocks.filter((block): block is JsonLd => block !== undefined),
  };
}
