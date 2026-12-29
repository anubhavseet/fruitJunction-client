/**
 * Shared Product SEO title, description, and JSON-LD builders used by
 * ProductDetailsPage (React runtime) and scripts/prerender-seo.mjs (build time).
 */
import { SITE_URL } from '../data/seoPages.js';
import { getProductPath } from './slug.js';

function cleanTrimToWord(text, maxLen) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= maxLen) return s;
  const sliced = s.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[,.;:\-–—]+$/, '')}…`;
}

export function buildProductSeoTitle(product) {
  if (!product) return 'Product | Fruit Junction Kolkata';
  const price = Math.round(Number(product.salePrice ?? product.price ?? 0));
  const priceTag = price > 0 ? ` — ₹${price}` : '';
  const full = `${product.name}${priceTag} | Kolkata`;
  if (full.length <= 60) return full;

  const medium = `${product.name}${priceTag}`;
  if (medium.length <= 60) return medium;

  return cleanTrimToWord(`${product.name}${priceTag}`, 60);
}

export function buildProductSeoDescription(product) {
  if (!product) {
    return 'Fresh fruit bowls, protein salads & cold-pressed juices delivered 6–9 AM across Kolkata.';
  }
  const price = Math.round(Number(product.salePrice ?? product.price ?? 0));
  const mrp = Math.round(Number(product.price ?? 0));
  const savingsNote = mrp > price && price > 0 ? ` (Save ₹${mrp - price})` : '';
  const rawDesc = String(product.description || product.detailedDescription || '').trim();
  const base = `${product.name}${price > 0 ? ` for ₹${price}${savingsNote}` : ''} in Kolkata. ${rawDesc} 6–9 AM delivery, zero added sugar.`;
  if (base.length <= 155) return base;

  const compact = `${product.name}${price > 0 ? ` — ₹${price}${savingsNote}` : ''}. ${rawDesc}`;
  if (compact.length <= 155) return compact;

  return cleanTrimToWord(compact, 155);
}

export function toAbsoluteSiteImage(imageUrl, siteUrl = SITE_URL) {
  const defaultImg = `${siteUrl}/images/og-cover.jpg`;
  if (!imageUrl) return defaultImg;
  const normalized = imageUrl.startsWith('/images/products/')
    ? imageUrl.replace(/\.png$/i, '.webp')
    : imageUrl;
  if (/^https?:\/\//i.test(normalized)) return normalized;
  return `${siteUrl}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}

export function getOfferValidityDates() {
  const now = new Date();
  const validFrom = `${now.getUTCFullYear()}-01-01`;
  const nextYear = new Date(now);
  nextYear.setUTCFullYear(nextYear.getUTCFullYear() + 1);
  const priceValidUntil = nextYear.toISOString().slice(0, 10);
  return { validFrom, priceValidUntil };
}

export function buildProductSchema(product, { siteUrl = SITE_URL, imageUrl } = {}) {
  if (!product) return null;
  const productPath = getProductPath(product);
  const effectivePrice = Number(product.salePrice ?? product.price ?? 0);
  const absImage = toAbsoluteSiteImage(imageUrl || product.imageUrl, siteUrl);
  const description = buildProductSeoDescription(product);
  const { validFrom, priceValidUntil } = getOfferValidityDates();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Menu', item: `${siteUrl}/menu` },
          { '@type': 'ListItem', position: 3, name: product.name, item: `${siteUrl}${productPath}` },
        ],
      },
      {
        '@type': 'Product',
        name: product.name,
        description,
        image: [absImage],
        sku: `FJ-${product.id}`,
        category: product.category,
        brand: {
          '@type': 'Brand',
          name: 'Fruit Junction',
        },
        offers: {
          '@type': 'Offer',
          url: `${siteUrl}${productPath}`,
          priceCurrency: 'INR',
          price: effectivePrice,
          validFrom,
          priceValidUntil,
          availability:
            product.inStock === false
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          seller: {
            '@type': 'Organization',
            name: 'Fruit Junction',
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: {
              '@type': 'MonetaryAmount',
              value: effectivePrice > 299 ? 0 : 40,
              currency: 'INR',
            },
            shippingDestination: {
              '@type': 'DefinedRegion',
              addressCountry: 'IN',
              addressRegion: 'WB',
            },
            deliveryTime: {
              '@type': 'ShippingDeliveryTime',
              handlingTime: {
                '@type': 'QuantitativeValue',
                minValue: 0,
                maxValue: 1,
                unitCode: 'DAY',
              },
              transitTime: {
                '@type': 'QuantitativeValue',
                minValue: 0,
                maxValue: 1,
                unitCode: 'DAY',
              },
            },
          },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'IN',
            returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
            merchantReturnLink: `${siteUrl}/refund-policy`,
          },
        },
      },
    ],
  };
}
