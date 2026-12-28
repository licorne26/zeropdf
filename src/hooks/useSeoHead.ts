import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildHead } from '../seo/head.ts';
import { findRoute, NOT_FOUND_ROUTE } from '../seo/routes.ts';

const JSON_LD_ATTRIBUTE = 'data-seo-jsonld';

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Keeps the document head in sync with the current route during client-side
 * navigation. The prerendered HTML already contains the same values for the
 * first request, so crawlers that do not run JavaScript see them too.
 */
export function useSeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const route = findRoute(pathname) ?? NOT_FOUND_ROUTE;
    const head = buildHead(route);

    document.title = head.title;
    setMeta('meta[name="description"]', 'name', 'description', head.description);
    setMeta('meta[name="robots"]', 'name', 'robots', head.robots);
    setMeta('meta[property="og:type"]', 'property', 'og:type', head.ogType);
    setMeta('meta[property="og:url"]', 'property', 'og:url', head.canonical);
    setMeta('meta[property="og:title"]', 'property', 'og:title', head.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', head.description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', head.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', head.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = head.canonical;

    // The prerendered page already carries JSON-LD for its own route (and may
    // include blocks only known at build time), so leave that set untouched.
    const existing = document.head.querySelectorAll(`script[${JSON_LD_ATTRIBUTE}]`);
    if (existing.length > 0 && existing[0].getAttribute(JSON_LD_ATTRIBUTE) === route.path) return;
    existing.forEach((node) => node.remove());
    for (const block of head.jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute(JSON_LD_ATTRIBUTE, route.path);
      script.textContent = JSON.stringify(block);
      document.head.appendChild(script);
    }
  }, [pathname]);
}
