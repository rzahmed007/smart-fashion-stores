const SITE_ORIGIN = 'https://smartfashionstores.in';

export interface SeoMetaOptions {
  title: string;
  description?: string;
  pathname?: string;
  noindex?: boolean;
  type?: 'website' | 'product';
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applySeoMeta({
  title,
  description,
  pathname,
  noindex = false,
  type = 'website',
}: SeoMetaOptions): void {
  if (typeof document === 'undefined') return;

  document.title = title;

  const cleanPath =
    pathname && pathname.startsWith('/')
      ? pathname === '/'
        ? '/'
        : pathname.replace(/\/+$/, '')
      : typeof window !== 'undefined'
        ? window.location.pathname || '/'
        : '/';
  const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;

  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:url', canonicalUrl);

  if (description) {
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:description', description);
  }
}
