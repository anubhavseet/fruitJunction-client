/**
 * Shared Product SEO title, description, and JSON-LD builders used by
 * ProductDetailsPage (React runtime) and scripts/prerender-seo.mjs (build time).
 */
import { CATEGORY_PAGES, SITE_URL } from '../data/seoPages.js';
import { getProductPath, getProductSlug } from './slug.js';

const PRODUCT_SEO_TITLE_OVERRIDES = {
  'loki-mint-detox-juice-300-ml': 'Lauki (Loki) Mint Detox Juice — ₹99 | Kolkata',
};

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
  const slug = getProductSlug(product);
  if (PRODUCT_SEO_TITLE_OVERRIDES[slug]) {
    return PRODUCT_SEO_TITLE_OVERRIDES[slug];
  }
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

export function getCategoryLandingForProduct(product) {
  if (!product?.category) return CATEGORY_PAGES[0];
  const catLower = String(product.category).toLowerCase();
  return (
    CATEGORY_PAGES.find(
      (c) => !c.isCorporate && c.catalogCategory.toLowerCase() === catLower,
    ) || CATEGORY_PAGES[0]
  );
}

export function buildProductFaqs(product) {
  if (!product) return [];
  const price = Math.round(Number(product.salePrice ?? product.price ?? 0));
  const isJuiceOrDetox = /juice|drink|smoothie/i.test(product.category || '');
  const prepLine = product.details?.preparation || 'Hand-prepared fresh before sunrise using triple-ozonated washing';
  const shelfLine = product.details?.shelfLife || 'Best consumed the same day';
  const storageLine = product.details?.storage || 'Keep refrigerated between 4°C and 8°C';

  return [
    {
      q: `Is ${product.name} prepared fresh with zero added sugar?`,
      a: `Yes. ${product.name} (₹${price}) is prepared at dawn (${prepLine.toLowerCase()}) with zero added sugar, zero artificial colors, and zero preservatives.`,
    },
    {
      q: `What time does ${product.name} arrive in Kolkata?`,
      a: `We deliver Monday to Saturday between 6:00–8:00 AM and 8:00–9:00 AM across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028). Delivery is free above ₹299 and on all morning subscription plans.`,
    },
    {
      q: isJuiceOrDetox
        ? `How should I store ${product.name} and can I subscribe daily?`
        : `How long does ${product.name} stay fresh and can I subscribe daily?`,
      a: `${shelfLine}. ${storageLine}. You can order single packs anytime or save with our 7-Day Fresh Trial (₹799) and Mon–Sat monthly subscriptions (skip or pause before 8:00 PM IST).`,
    },
  ];
}

export function buildProductSchema(product, { siteUrl = SITE_URL, imageUrl } = {}) {
  if (!product) return null;
  const productPath = getProductPath(product);
  const effectivePrice = Number(product.salePrice ?? product.price ?? 0);
  const absImage = toAbsoluteSiteImage(imageUrl || product.imageUrl, siteUrl);
  const description = buildProductSeoDescription(product);
  const { validFrom, priceValidUntil } = getOfferValidityDates();
  const faqs = buildProductFaqs(product);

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
      ...(faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };
}
