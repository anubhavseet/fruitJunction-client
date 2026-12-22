/**
 * Maps legacy /images/products/*.png paths (from backend DB seeds) to
 * optimized .webp equivalents while leaving external URLs and uploads intact.
 */
export function resolveProductImage(url) {
  if (!url) return '';
  if (url.startsWith('/images/products/') && url.toLowerCase().endsWith('.png')) {
    return url.slice(0, -4) + '.webp';
  }
  return url;
}

/**
 * Provides the original .png path as a graceful fallback if a .webp image fails to load.
 */
export function handleProductImageError(e, originalUrl) {
  const img = e.currentTarget;
  if (!img.dataset.triedFallback && originalUrl && img.src !== originalUrl) {
    img.dataset.triedFallback = '1';
    img.src = originalUrl;
    return;
  }
  img.style.display = 'none';
  if (img.parentElement && !img.parentElement.querySelector('.img-fallback-glyph')) {
    const span = document.createElement('span');
    span.className = 'img-fallback-glyph';
    span.textContent = '🍊';
    span.setAttribute('aria-hidden', 'true');
    img.parentElement.appendChild(span);
  }
}
