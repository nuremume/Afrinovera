import { useEffect } from 'react';

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useSeo(config: SeoConfig) {
  const jsonString = config.jsonLd ? JSON.stringify(config.jsonLd) : '';

  useEffect(() => {
    const fullTitle = config.title.includes('AFRINOVERA')
      ? config.title
      : `${config.title} | AFRINOVERA Technologies`;

    document.title = fullTitle;
    setMetaTag('name', 'description', config.description);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', config.description);
    setMetaTag('property', 'og:type', config.type || 'website');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', config.description);

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${config.path.startsWith('/') ? config.path : `/${config.path}`}`;
    setMetaTag('property', 'og:url', canonicalUrl);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const ldId = 'afrinovera-jsonld';
    const existingLd = document.getElementById(ldId);
    if (jsonString) {
      const script = existingLd || document.createElement('script');
      script.id = ldId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = jsonString;
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [config.title, config.description, config.path, config.type, jsonString]);
}

export function SeoHead(props: SeoConfig) {
  useSeo(props);
  return null;
}

export function organizationJsonLd(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'AFRINOVERA Technologies',
    url: origin,
    slogan: 'Innovation Beyond Boundaries.',
    description:
      'Building intelligent solutions. Creating global opportunities. Shaping the future through technology.',
    email: 'info@afrinovera.com',
  };
}
