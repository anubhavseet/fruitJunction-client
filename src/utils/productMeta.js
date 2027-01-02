/**
 * Derives concise Stitch-style dietary chips and compact subtitles
 * from Fruit Junction product records.
 */
export function getDietaryBadge(product) {
  const name = (product?.name || '').toLowerCase();
  const cat = (product?.category || '').toLowerCase();
  const desc = (product?.description || '').toLowerCase();

  if (name.includes('diabetic') || name.includes('loki') || name.includes('amla') || cat.includes('detox')) {
    return { label: 'Diabetic-Safe', tone: 'green' };
  }
  if (name.includes('paneer') || name.includes('rajma') || name.includes('sprout') || name.includes('protein') || cat.includes('salad')) {
    return { label: 'High Protein', tone: 'yellow' };
  }
  if (name.includes('pregnancy') || desc.includes('pregnancy')) {
    return { label: 'Pregnancy-Safe', tone: 'green' };
  }
  return { label: 'No Sugar', tone: 'green' };
}

export function getShortSpec(product) {
  const qty =
    product?.quantity ||
    product?.details?.quantity ||
    (/juice|drink|smoothie/i.test(product?.category || '') ? '300ml' : '250g');

  const ing = Array.isArray(product?.ingredients) && product.ingredients.length > 0
    ? product.ingredients.slice(0, 2).join(' & ')
    : '';

  if (ing) return `${qty} · ${ing}`;
  const catShort = (product?.category || '').replace(/Fresh & Healthy |Healthy |Fresh /g, '').trim();
  return catShort ? `${qty} · ${catShort}` : qty;
}

export function getProductImageAlt(product, zoneName = 'Kolkata') {
  if (!product) {
    return `Fresh cut fruit bowl, protein salad and cold-pressed juice delivered in ${zoneName}`;
  }
  const qty =
    product?.quantity ||
    product?.details?.quantity ||
    (/juice|drink|smoothie/i.test(product?.category || '') ? '300 ml' : '250g');
  const cat = String(product?.category || '').toLowerCase();

  if (cat.includes('fruit bowl')) {
    return `${product.name} (${qty}) — fresh cut mixed fruit bowl delivered 6–9 AM in ${zoneName}`;
  }
  if (cat.includes('salad') || cat.includes('sprout')) {
    return `${product.name} (${qty}) — fresh high-protein vegetarian salad delivered in ${zoneName}`;
  }
  if (cat.includes('detox') || cat.includes('juice')) {
    return `${product.name} (${qty}) — 100% raw cold-pressed juice with zero added sugar in ${zoneName}`;
  }
  return `${product.name} (${qty}) — fresh morning delivery in ${zoneName}`;
}

export const KOLKATA_ZONES = [
  { label: 'Salt Lake', pincode: '700091' },
  { label: 'New Town', pincode: '700156' },
  { label: 'Park Street', pincode: '700016' },
  { label: 'Ballygunge', pincode: '700019' },
  { label: 'Behala', pincode: '700034' },
  { label: 'Dum Dum', pincode: '700028' },
];
