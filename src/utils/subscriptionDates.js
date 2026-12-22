const DAY_CODES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DEFAULT_DELIVERY_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
export const CUTOFF_HOUR_IST = 20; // 8:00 PM IST

export function getIstNowParts() {
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    hour12: false,
  }).format(now);
  const minuteStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    minute: '2-digit',
  }).format(now);
  return {
    dateStr,
    hour: parseInt(hourStr, 10),
    minute: parseInt(minuteStr, 10),
  };
}

export function addDaysIso(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function getDayCode(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return DAY_CODES[dt.getUTCDay()];
}

export function isSundayIso(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  return getDayCode(dateStr) === 'SUN';
}

export function getMinStartDateIso(allowedDays = DEFAULT_DELIVERY_DAYS) {
  const { dateStr: todayIst, hour } = getIstNowParts();
  let cursor = hour >= CUTOFF_HOUR_IST ? addDaysIso(todayIst, 2) : addDaysIso(todayIst, 1);
  let safety = 0;
  while (!allowedDays.includes(getDayCode(cursor)) && safety < 14) {
    cursor = addDaysIso(cursor, 1);
    safety++;
  }
  return cursor;
}

export function getTomorrowIstIso() {
  const { dateStr: todayIst } = getIstNowParts();
  return addDaysIso(todayIst, 1);
}

export function generateDeliveryPreview(
  startDate,
  durationDays,
  allowedDays = DEFAULT_DELIVERY_DAYS,
) {
  if (!startDate || !/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !durationDays) {
    return { startDate: '', endDate: '', dates: [] };
  }
  const days = allowedDays?.length ? allowedDays : DEFAULT_DELIVERY_DAYS;
  const dates = [];
  let cursor = startDate;
  let safety = 0;
  while (dates.length < durationDays && safety < 365) {
    if (days.includes(getDayCode(cursor))) {
      dates.push(cursor);
    }
    cursor = addDaysIso(cursor, 1);
    safety++;
  }
  return {
    startDate: dates[0] || startDate,
    endDate: dates[dates.length - 1] || startDate,
    dates,
  };
}

export function canSkipDeliveryDate(deliveryDate) {
  const { dateStr: todayIst, hour } = getIstNowParts();
  const tomorrowIst = addDaysIso(todayIst, 1);
  if (deliveryDate <= todayIst) {
    return { allowed: false, reason: 'Past or same-day deliveries cannot be skipped' };
  }
  if (deliveryDate === tomorrowIst && hour >= CUTOFF_HOUR_IST) {
    return { allowed: false, reason: '8:00 PM IST cutoff passed for tomorrow' };
  }
  return { allowed: true, reason: '' };
}

export function getCutoffMessage() {
  const { hour, minute } = getIstNowParts();
  if (hour >= CUTOFF_HOUR_IST) {
    return 'Past 8:00 PM IST cutoff — earliest start/change is the day after tomorrow.';
  }
  const minsLeft = (CUTOFF_HOUR_IST - hour) * 60 - minute;
  const hrs = Math.floor(minsLeft / 60);
  const mins = minsLeft % 60;
  const remaining = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  return `Order or edit before 8:00 PM IST (${remaining} left) for tomorrow's drop.`;
}

export function formatShortDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(dt);
}

export function getSafeRedirectPath(rawPath, fallback = '/') {
  if (!rawPath || typeof rawPath !== 'string') return fallback;
  if (!rawPath.startsWith('/') || rawPath.startsWith('//')) return fallback;
  return rawPath;
}
