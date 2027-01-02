/**
 * Shared Product SEO title, description, and JSON-LD builders used by
 * ProductDetailsPage (React runtime) and scripts/prerender-seo.mjs (build time).
 */
import { CATEGORY_PAGES, SITE_URL } from '../data/seoPages.js';
import { resolveProductImage } from './imageUrl.js';
import { getProductPath, getProductSlug } from './slug.js';

const PRODUCT_SEO_TITLE_OVERRIDES = {
  'loki-mint-detox-juice-300-ml': 'Lauki (Loki) Mint Detox Juice — ₹99 | Kolkata',
};

const PRODUCT_EDITORIAL_BY_SLUG = {
  'cream-chia-paneer-salad': {
    bestForTitle: 'Ideal for post-workout recovery & high-protein office lunches',
    bestForCopy: 'Delivers 28g bioavailable vegetarian protein from fresh malai paneer and organic chia seeds in a 250g chilled bowl—light enough before Salt Lake Sector V or New Town work hours without heavy mayonnaise.',
    pairingCopy: 'Pair with a low-calorie Lemon Mint Green Cooler (₹89) or add to your weekly fitness rotation.',
    pairingLabel: 'Explore High-Protein Salads',
    pairingPath: '/protein-salads-kolkata',
  },
  'high-protein-rajma-salad-250-gms': {
    bestForTitle: 'Sustained complex-carb energy without afternoon crashes',
    bestForCopy: 'Slow-cooked Jammu red kidney beans paired with crisp sweet corn, capsicum, and lemon-olive dressing keep blood sugar steady for long commutes and vegetarian protein goals.',
    pairingCopy: 'Alternate with Cream Chia Paneer Salad or start a Health Routine morning plan.',
    pairingLabel: 'Compare Protein Salads',
    pairingPath: '/protein-salads-kolkata',
  },
  'lettuce-paprika-paneer-salad': {
    bestForTitle: 'Low-carb smoky paprika paneer bowl for clean lunch & dinner',
    bestForCopy: 'Marinated Spanish paprika cottage cheese over hand-torn iceberg lettuce and Kalamata olives brings restaurant-grade crunch with zero synthetic sauces or refined sugar.',
    pairingCopy: 'Qualifies directly for free Kolkata delivery on single orders (above ₹299).',
    pairingLabel: 'View Delivery Areas',
    pairingPath: '/delivery-areas',
  },
  'paneer-protein-salad-classic': {
    bestForTitle: 'Everyday ₹189 malai paneer protein bowl with jeera & mint',
    bestForCopy: 'Traditional Indian roasted cumin, Himalayan pink rock salt, Roma tomatoes, and cooling English cucumber keep digestion light while delivering clean daily vegetarian protein.',
    pairingCopy: 'Combine with a Tropical Mango Fruit Bowl to cross ₹299 for free Kolkata delivery.',
    pairingLabel: 'Browse Fresh Fruit Bowls',
    pairingPath: '/fruit-bowls-kolkata',
  },
  'creamy-fruit-bowl-deluxe': {
    bestForTitle: 'Probiotic Greek honey-yogurt fruit medley for wholesome breakfasts',
    bestForCopy: 'Combines crisp Washington red apples, Alphonso mango, kiwi, pomegranate, and banana in light probiotic yogurt—replacing sugar-heavy desserts and packaged cereal.',
    pairingCopy: 'Included in our rotating Health Routine & Family Basket morning plans.',
    pairingLabel: 'See Morning Plans',
    pairingPath: '/plans',
  },
  'exotic-fruit-mix-bowl': {
    bestForTitle: 'Antioxidant-rich imported berries, kiwi & pink dragon fruit',
    bestForCopy: 'Hand-sliced each morning at 4:30 AM with pink dragon fruit, imported blueberries, Zespri kiwi, red globe grapes, and roasted chia seeds—never stored in overnight supermarket cold rooms.',
    pairingCopy: 'Available in our Mixed Fruit Boxes collection and 7-Day Fresh Trial.',
    pairingLabel: 'Explore Mixed Fruit Boxes',
    pairingPath: '/mixed-fruit-box-kolkata',
  },
  'tropical-mango-fruit-bowl': {
    bestForTitle: 'Generous 350g zero-prep morning mixed fruit box',
    bestForCopy: 'Sun-ripened Alphonso mango, sweet Queen pineapple, honey papaya, and hydrating watermelon topped with fresh mint and chia sprinkles—triple-ozonated washed before cutting.',
    pairingCopy: 'Try 7 daily rotating fruit bowls + juices with our ₹799 7-Day Fresh Trial.',
    pairingLabel: 'Try 7-Day Fresh Trial',
    pairingPath: '/subscribe/trial-7-day',
  },
  'nutritious-sprout-salad': {
    bestForTitle: 'Living moong & kala chana sprouts without 36-hour home soaking',
    bestForCopy: 'Freshly sprouted green gram and black chana tossed with cucumber, Roma tomatoes, ruby pomegranate, and lemon juice—zero oil, zero cholesterol, and gentle on morning digestion.',
    pairingCopy: 'Available daily inside our Health Routine (₹3,000/mo) morning pass.',
    pairingLabel: 'Explore Fresh Sprouts',
    pairingPath: '/sprouts-salad-kolkata',
  },
  'loki-mint-detox-juice-300-ml': {
    bestForTitle: 'Empty-stomach lauki & mint morning tonic for acidity relief',
    bestForCopy: 'Cold-pressed raw from tender, quality-checked bottle gourd (lauki), fresh peppermint, ginger root, and lemon—never diluted with water and strictly free of sugar.',
    pairingCopy: 'Follow 20–30 minutes later with a Tropical Fruit Bowl or Nutritious Sprout Salad.',
    pairingLabel: 'Read 7-Day Detox Guide',
    pairingPath: '/blog/7-day-detox-juice-routine-kolkata',
  },
  'amla-anar-detox-juice-300-ml': {
    bestForTitle: 'High-Vitamin C wild Indian gooseberry & ruby pomegranate elixir',
    bestForCopy: 'Pairs iron-supporting Vitamin C from raw green amla with polyphenol-rich Maharashtra anar arils and a warming pinch of ginger—cold-pressed before sunrise.',
    pairingCopy: 'Rotate with Loki Mint and Carrot Beet Ginger in our Detox Drinks menu.',
    pairingLabel: 'Explore Detox Drinks',
    pairingPath: '/detox-drinks-kolkata',
  },
  'lemon-mint-green-cooler-300-ml': {
    bestForTitle: 'Low-calorie ₹89 electrolyte refresher for Kolkata heat & gym',
    bestForCopy: 'Crisp field cucumber cold-blended with peppermint, freshly squeezed yellow lemon, tender coconut essence, and pink Himalayan salt for instant hydration without sugar.',
    pairingCopy: 'Great paired with Paneer Protein Salad Classic or Nutritious Sprout Salad.',
    pairingLabel: 'Order Fresh Juice Online',
    pairingPath: '/order-fresh-juice-online-kolkata',
  },
  'carrot-beet-ginger-detox-300-ml': {
    bestForTitle: 'Natural dietary nitrates for pre-workout stamina & hemoglobin support',
    bestForCopy: 'Sweet farm red carrots and deep crimson beetroot cold-pressed with spicy fresh ginger root and lemon—zero water dilution and zero pasteurization heat.',
    pairingCopy: 'Explore all raw vegetable and Ayurvedic detox juices in Kolkata.',
    pairingLabel: 'Explore Detox Drinks',
    pairingPath: '/detox-drinks-kolkata',
  },
  'pure-cold-pressed-orange-juice': {
    bestForTitle: '100% pure Nagpur oranges with natural pulp — zero added water',
    bestForCopy: 'Freshly pressed each morning without heat pasteurization so delicate Vitamin C, natural citrus bioflavonoids, and fresh orchard flavor arrive intact before 9 AM.',
    pairingCopy: 'Include daily bottles in the Solo Morning (₹1,999/mo) subscription pass.',
    pairingLabel: 'Solo Morning Plan',
    pairingPath: '/subscribe/solo-morning',
  },
  'watermelon-fresh-juice-300-ml': {
    bestForTitle: 'L-Citrulline post-run & summer hydration tonic',
    bestForCopy: 'Pressed from ripe Indian watermelons with a bright squeeze of yellow lemon and mint—naturally sweet without sugar syrup, ice dilution, or preservatives.',
    pairingCopy: 'Compare all raw cold-pressed fruit juices delivered 6–9 AM in Kolkata.',
    pairingLabel: 'Cold-Pressed Juices',
    pairingPath: '/cold-pressed-juices-kolkata',
  },
  'fresh-pomegranate-juice-300-ml': {
    bestForTitle: 'Pure Maharashtra anar arils — 100% undiluted heart-healthy juice',
    bestForCopy: 'Cold-pressed strictly from ruby red pomegranate arils with zero added water or sugar, retaining potent punicalagin antioxidants for hemoglobin and cardiovascular support.',
    pairingCopy: 'Pair with Royal Dry Fruits & Nuts Bowl or add to your monthly juice routine.',
    pairingLabel: 'Cold-Pressed Juices',
    pairingPath: '/cold-pressed-juices-kolkata',
  },
  'wild-berry-blast-smoothie': {
    bestForTitle: 'Probiotic Greek yogurt & triple-berry morning smoothie',
    bestForCopy: 'Blends imported blueberries, Mahabaleshwar strawberries, tart cranberries, almond milk, chia seeds, and wildflower honey into a filling 350 ml breakfast drink.',
    pairingCopy: 'Explore all fresh smoothies and cold-pressed juices across Kolkata.',
    pairingLabel: 'Order Fresh Juice Online',
    pairingPath: '/order-fresh-juice-online-kolkata',
  },
  'royal-dry-fruits-and-nuts-bowl': {
    bestForTitle: 'Portion-controlled 200g California almonds, walnuts & Afghan raisins',
    bestForCopy: 'Hand-sorted luxury dry fruit and nut medley vacuum-sealed with zero added salt, trans fats, or sugar—ideal for desk snacking, gifting, and kids’ tiffins across Kolkata.',
    pairingCopy: 'Free morning delivery on every order (₹299+ qualifies automatically).',
    pairingLabel: 'Explore Mixed Fruit Boxes',
    pairingPath: '/mixed-fruit-box-kolkata',
  },
  'superfood-7-seeds-blend': {
    bestForTitle: 'Zero-oil roasted 7-seed micronutrient booster for bowls & oats',
    bestForCopy: 'Combines chia, golden flax, pumpkin pepitas, sunflower, watermelon, sesame seeds, and hemp hearts for concentrated zinc, magnesium, fiber, and plant protein.',
    pairingCopy: 'Sprinkle over Creamy Fruit Bowl Deluxe or Cream Chia Paneer Salad.',
    pairingLabel: 'Browse Full Menu',
    pairingPath: '/menu',
  },
};

export function getProductEditorialInsights(product) {
  if (!product) return null;
  const slug = getProductSlug(product);
  if (PRODUCT_EDITORIAL_BY_SLUG[slug]) {
    return PRODUCT_EDITORIAL_BY_SLUG[slug];
  }
  const ingSummary = Array.isArray(product.ingredients) && product.ingredients.length
    ? product.ingredients.slice(0, 4).join(', ')
    : 'handpicked fresh produce';
  return {
    bestForTitle: `Prepared fresh at dawn with ${ingSummary}`,
    bestForCopy: `${product.name} is washed in triple-ozonated water, packed fresh the same morning without preservatives or added sugar, and delivered chilled across Kolkata between 6:00 AM and 9:00 AM.`,
    pairingCopy: 'Combine with another bowl or juice above ₹299 for free morning delivery across Kolkata.',
    pairingLabel: 'Browse Full Menu',
    pairingPath: '/menu',
  };
}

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

export function toAbsoluteSiteImage(imageUrl, siteUrl = SITE_URL, product = null) {
  const defaultImg = `${siteUrl}/images/og-cover.jpg`;
  const resolved = resolveProductImage(imageUrl, product);
  if (!resolved) return defaultImg;
  if (/^https?:\/\//i.test(resolved)) return resolved;
  return `${siteUrl}${resolved.startsWith('/') ? '' : '/'}${resolved}`;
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
  const isDryOrSeed = /dry fruit|seed/i.test(product.category || '');
  const qty = product.details?.quantity || product.quantity || (isJuiceOrDetox ? '300 ml' : '250g');
  const prepLine = product.details?.preparation || 'Hand-prepared fresh before sunrise using triple-ozonated washing';
  const shelfLine = product.details?.shelfLife || 'Best consumed the same day';
  const storageLine = product.details?.storage || 'Keep refrigerated between 4°C and 8°C';
  const ingredientsText = Array.isArray(product.ingredients) && product.ingredients.length
    ? product.ingredients.slice(0, 4).join(', ')
    : 'fresh seasonal ingredients';

  return [
    {
      q: `What ingredients are inside ${product.name} (${qty})?`,
      a: `${product.name} (₹${price}) is made fresh with ${ingredientsText} (${prepLine.toLowerCase()}) — strictly zero added sugar, artificial colors, or preservatives.`,
    },
    {
      q: `How is ${product.name} delivered across Kolkata and is delivery free?`,
      a: `We deliver Monday to Saturday in 6:00–8:00 AM and 8:00–9:00 AM slots across Salt Lake (700091), New Town (700156), Park Street (700016), Ballygunge (700019), Behala (700034), and Dum Dum (700028). Delivery is free on orders above ₹299 and on all morning subscriptions.`,
    },
    {
      q: isDryOrSeed
        ? `How long does ${product.name} (${qty}) stay fresh and how should I store it?`
        : isJuiceOrDetox
          ? `Is ${product.name} cold-pressed raw without water or sugar?`
          : `How fresh is ${product.name} and can I add it to a morning plan?`,
      a: isDryOrSeed
        ? `${shelfLine}. ${storageLine}. Airtight sealed for office desks, tiffins, and gifting across Kolkata.`
        : isJuiceOrDetox
          ? `Yes — 100% raw and unpasteurized with zero added water or sugar. ${shelfLine}. ${storageLine}. Save 20% with monthly morning passes.`
          : `${shelfLine}. ${storageLine}. Order single bowls anytime or save with our 7-Day Fresh Trial (₹799) and Mon–Sat monthly subscriptions (skip before 8:00 PM IST).`,
    },
  ];
}

export function buildProductSchema(product, { siteUrl = SITE_URL, imageUrl } = {}) {
  if (!product) return null;
  const productPath = getProductPath(product);
  const effectivePrice = Number(product.salePrice ?? product.price ?? 0);
  const absImage = toAbsoluteSiteImage(imageUrl || product.imageUrl, siteUrl, product);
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
