import type { Business, Offer, Review } from '../types/portal';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatDateShort(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isOfferActive(offer: Offer, nowDate: Date = new Date()): boolean {
  const today = nowDate.toISOString().slice(0, 10);
  return offer.startDate <= today && offer.endDate >= today;
}

export function getOpenStatus(business: Business, now: Date = new Date()): {
  isOpen: boolean;
  label: string;
} {
  const openStr = business.openingTime || '09:00';
  const closeStr = business.closingTime || '21:00';
  const [oh, om] = openStr.split(':').map(Number);
  const [ch, cm] = closeStr.split(':').map(Number);

  if ([oh, om, ch, cm].some((n) => Number.isNaN(n))) {
    return { isOpen: true, label: `Open ${openStr}–${closeStr}` };
  }

  const minsNow = now.getHours() * 60 + now.getMinutes();
  const minsOpen = oh * 60 + om;
  const minsClose = ch * 60 + cm;

  const isOpen =
    minsClose >= minsOpen
      ? minsNow >= minsOpen && minsNow <= minsClose
      : minsNow >= minsOpen || minsNow <= minsClose;

  return {
    isOpen,
    label: isOpen ? `Open until ${closeStr}` : `Closed · Opens ${openStr}`,
  };
}

export function getBusinessRatingStats(
  businessId: string,
  reviews: Review[]
): { averageRating: number; reviewCount: number } {
  const matching = reviews.filter((r) => r.businessId === businessId);
  if (matching.length === 0) {
    return { averageRating: 0, reviewCount: 0 };
  }
  const sum = matching.reduce((acc, r) => acc + r.rating, 0);
  return {
    averageRating: Math.round((sum / matching.length) * 10) / 10,
    reviewCount: matching.length,
  };
}

export function sanitizeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'category';
}

export function isValidIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned) || /^(\+91)?\d{10,12}$/.test(cleaned);
}
