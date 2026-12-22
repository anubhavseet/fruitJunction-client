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

export const KOLKATA_ZONES = [
  { label: 'Salt Lake', pincode: '700091' },
  { label: 'New Town', pincode: '700156' },
  { label: 'Park Street', pincode: '700016' },
  { label: 'Ballygunge', pincode: '700019' },
  { label: 'Behala', pincode: '700034' },
  { label: 'Dum Dum', pincode: '700028' },
];
