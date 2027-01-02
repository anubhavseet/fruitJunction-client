import { getProductSlug } from './slug.js';

const PRODUCT_IMAGE_OVERRIDES = {
  'high-protein-rajma-salad-250-gms': '/images/products/rajma_salad.webp',
  'lettuce-paprika-paneer-salad': '/images/products/vegetable_salad.webp',
  'exotic-fruit-mix-bowl': '/images/products/exotic_fruit_mix.webp',
  'loki-mint-detox-juice-300-ml': '/images/products/loki_mint_juice.webp',
  'amla-anar-detox-juice-300-ml': '/images/products/amla_anar_juice.webp',
  'lemon-mint-green-cooler-300-ml': '/images/products/green_detox_juice.webp',
  'carrot-beet-ginger-detox-300-ml': '/images/products/carrot_beet_juice.webp',
  'royal-dry-fruits-and-nuts-bowl': '/images/products/dry_fruits_bowl.webp',
  'superfood-7-seeds-blend': '/images/products/seven_seeds_blend.webp',
};

/**
 * Maps legacy /images/products/*.png paths (from backend DB seeds) to
 * optimized .webp equivalents while correcting shared/mismatched seed images
 * and leaving external URLs and custom uploads intact.
 */
export function resolveProductImage(url, product = null) {
  if (product) {
    const slug = getProductSlug(product);
    if (PRODUCT_IMAGE_OVERRIDES[slug] && (!url || url.startsWith('/images/products/'))) {
      return PRODUCT_IMAGE_OVERRIDES[slug];
    }
  }
  if (!url) return '';
  if (url.startsWith('/images/products/') && url.toLowerCase().endsWith('.png')) {
    return url.slice(0, -4) + '.webp';
  }
  return url;
}

/**
 * Provides the original .png path as a graceful fallback if a .webp image fails to load.
 */
export function handleProductImageError(e) {
  const img = e.currentTarget;
  img.style.display = 'none';
  if (img.parentElement && !img.parentElement.querySelector('.img-fallback-glyph')) {
    const span = document.createElement('span');
    span.className = 'img-fallback-glyph';
    span.textContent = '🍊';
    span.setAttribute('aria-hidden', 'true');
    img.parentElement.appendChild(span);
  }
}
