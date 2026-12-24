import { useEffect } from 'react';
import { SITE_URL } from '../utils/analytics';

const DEFAULT_TITLE = 'Fruit Junction | Fresh Fruit Bowls, Salads & Juices Delivered in Kolkata';
const DEFAULT_DESCRIPTION =
  'Morning-fresh cut fruit bowls, high-protein paneer salads, detox drinks, and cold-pressed juices delivered 6–9 AM across Salt Lake, New Town, Park Street & Kolkata. Zero added sugar.';
const DEFAULT_IMAGE = `${SITE_URL}/images/og-cover.jpg`;

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

/**
 * Updates document title, meta tags, canonical link, Open Graph/Twitter tags,
 * robots directive, and optional route-specific JSON-LD schema cleanly on React 19.
 */
export default function SEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  image = DEFAULT_IMAGE,
  type = 'website',
  noindex = false,
  schema = null,
}) {
  const canonicalUrl = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const absoluteImage = toAbsoluteUrl(image);
  const schemaJson = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', absoluteImage);

    upsertMeta('name', 'twitter:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteImage);

    const scriptId = 'ld-json-route';
    let scriptEl = document.getElementById(scriptId);
    if (schemaJson) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.type = 'application/ld+json';
        scriptEl.id = scriptId;
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = schemaJson;
    } else if (scriptEl) {
      scriptEl.remove();
    }

    return () => {
      if (schemaJson) {
        const el = document.getElementById(scriptId);
        if (el) el.remove();
      }
    };
  }, [title, description, canonicalUrl, absoluteImage, type, noindex, schemaJson]);

  return null;
}
