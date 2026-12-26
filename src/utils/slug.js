/**
 * Deterministic SEO slug helpers shared by React app & Node build scripts.
 */
export function slugifyText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function getProductSlug(product) {
  if (!product) return '';
  if (product.slug) return String(product.slug);
  const nameSlug = slugifyText(product.name || '');
  return nameSlug || String(product.id || '');
}

export function getProductPath(product) {
  const slug = getProductSlug(product);
  return slug ? `/product/${slug}` : '/menu';
}

export function findProductByIdOrSlug(products = [], idOrSlug = '') {
  const key = String(idOrSlug || '').trim().toLowerCase();
  if (!key) return null;

  return (
    products.find((p) => String(p.id).toLowerCase() === key) ||
    products.find((p) => getProductSlug(p) === key) ||
    null
  );
}
