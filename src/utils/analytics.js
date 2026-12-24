/**
 * Lightweight GA4 / Google Tag Manager dataLayer helper for SPA & ecommerce events.
 */
export const SITE_URL = 'https://fruitjunction.in';

export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });
}

export function trackPageView(path, title) {
  trackEvent('page_view', {
    page_path: path,
    page_title: title || (typeof document !== 'undefined' ? document.title : ''),
    page_location: `${SITE_URL}${path}`,
  });
}

export function toGaItem(product, quantity = 1) {
  if (!product) return null;
  const price = Number(product.salePrice ?? product.price ?? 0);
  return {
    item_id: String(product.id ?? product.productId ?? ''),
    item_name: product.name || '',
    item_category: product.category || 'Fresh Food',
    price,
    quantity: Number(quantity) || 1,
  };
}

export function trackViewItem(product) {
  const item = toGaItem(product, 1);
  if (!item) return;
  trackEvent('view_item', {
    ecommerce: {
      currency: 'INR',
      value: item.price,
      items: [item],
    },
  });
}

export function trackAddToCart(product, quantity = 1) {
  const item = toGaItem(product, quantity);
  if (!item) return;
  trackEvent('add_to_cart', {
    ecommerce: {
      currency: 'INR',
      value: Number((item.price * item.quantity).toFixed(2)),
      items: [item],
    },
  });
}

export function trackBeginCheckout(items = [], value = 0) {
  const gaItems = items
    .map((it) => toGaItem(it.product || it, it.quantity || 1))
    .filter(Boolean);
  trackEvent('begin_checkout', {
    ecommerce: {
      currency: 'INR',
      value: Number(value) || 0,
      items: gaItems,
    },
  });
}

export function trackPurchase({ transactionId, value, items = [], paymentMethod = '' }) {
  const gaItems = items
    .map((it) => toGaItem(it.product || it, it.quantity || 1))
    .filter(Boolean);
  trackEvent('purchase', {
    ecommerce: {
      transaction_id: String(transactionId || ''),
      currency: 'INR',
      value: Number(value) || 0,
      payment_type: paymentMethod || undefined,
      items: gaItems,
    },
  });
}
