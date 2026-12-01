import type {
  Advertisement,
  AnalyticsEvent,
  Business,
  Category,
  Product,
  Review,
} from '../types/portal';
import { getBusinessRatingStats } from './formatters';

export interface DailySeriesPoint {
  date: string;
  label: string;
  profileViews: number;
  searches: number;
  productViews: number;
  adClicks: number;
  contacts: number;
  total: number;
}

export interface NamedMetricPoint {
  id: string;
  name: string;
  value: number;
  secondary?: number;
}

export interface RatingDistributionPoint {
  stars: string;
  count: number;
}

export function buildDailyAnalyticsSeries(
  events: AnalyticsEvent[],
  filterBusinessIds?: Set<string>
): DailySeriesPoint[] {
  const filtered = filterBusinessIds
    ? events.filter((e) => filterBusinessIds.has(e.businessId))
    : events;

  const byDay: Record<string, DailySeriesPoint> = {};

  for (const evt of filtered) {
    const key = evt.dayKey || evt.createdAt.slice(0, 10);
    if (!byDay[key]) {
      const dt = new Date(`${key}T00:00:00Z`);
      const label = Number.isNaN(dt.getTime())
        ? key
        : dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      byDay[key] = {
        date: key,
        label,
        profileViews: 0,
        searches: 0,
        productViews: 0,
        adClicks: 0,
        contacts: 0,
        total: 0,
      };
    }

    const row = byDay[key];
    if (evt.eventType === 'profile_view') row.profileViews += 1;
    else if (evt.eventType === 'search_impression') row.searches += 1;
    else if (evt.eventType === 'product_view') row.productViews += 1;
    else if (evt.eventType === 'ad_click') row.adClicks += 1;
    else if (evt.eventType === 'contact_click') row.contacts += 1;
    row.total += 1;
  }

  return Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date));
}

export function buildMostViewedBusinesses(
  events: AnalyticsEvent[],
  businesses: Business[],
  limit = 7
): NamedMetricPoint[] {
  const counts: Record<string, number> = {};
  for (const evt of events) {
    if (evt.eventType === 'profile_view' || evt.eventType === 'product_view') {
      counts[evt.businessId] = (counts[evt.businessId] || 0) + 1;
    }
  }

  return businesses
    .filter((b) => b.status === 'approved')
    .map((b) => ({
      id: b.id,
      name: b.name.length > 22 ? `${b.name.slice(0, 20)}…` : b.name,
      value: counts[b.id] || 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function buildMostSearchedCategories(
  events: AnalyticsEvent[],
  categories: Category[],
  businesses: Business[]
): NamedMetricPoint[] {
  const bizCatMap: Record<string, string> = {};
  for (const b of businesses) {
    bizCatMap[b.id] = b.categoryId;
  }

  const counts: Record<string, number> = {};
  for (const evt of events) {
    const catId = evt.categoryId || bizCatMap[evt.businessId];
    if (catId) {
      counts[catId] = (counts[catId] || 0) + 1;
    }
  }

  return categories
    .map((c) => ({
      id: c.id,
      name: c.name,
      value: counts[c.id] || 0,
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 7);
}

export function buildPopularLocations(
  events: AnalyticsEvent[],
  businesses: Business[]
): NamedMetricPoint[] {
  const bizCityMap: Record<string, string> = {};
  for (const b of businesses) {
    bizCityMap[b.id] = b.city;
  }

  const counts: Record<string, number> = {};
  for (const evt of events) {
    const city = evt.city || bizCityMap[evt.businessId];
    if (city) {
      counts[city] = (counts[city] || 0) + 1;
    }
  }

  return Object.entries(counts)
    .map(([city, value]) => ({ id: city, name: city, value }))
    .sort((a, b) => b.value - a.value);
}

export function buildPopularProducts(
  events: AnalyticsEvent[],
  products: Product[],
  businesses: Business[],
  filterBusinessIds?: Set<string>
): NamedMetricPoint[] {
  const targetCounts: Record<string, number> = {};
  const bizCounts: Record<string, number> = {};

  for (const evt of events) {
    if (evt.eventType === 'product_view') {
      if (evt.targetId) {
        targetCounts[evt.targetId] = (targetCounts[evt.targetId] || 0) + 1;
      }
      bizCounts[evt.businessId] = (bizCounts[evt.businessId] || 0) + 1;
    }
  }

  const bizNames: Record<string, string> = {};
  for (const b of businesses) bizNames[b.id] = b.name;

  return products
    .filter((p) => !filterBusinessIds || filterBusinessIds.has(p.businessId))
    .map((p) => ({
      id: p.id,
      name: p.name.length > 22 ? `${p.name.slice(0, 20)}…` : p.name,
      value: (targetCounts[p.id] || 0) + Math.floor((bizCounts[p.businessId] || 0) / 3),
      secondary: p.priceInr,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

export function buildRatingDistribution(
  reviews: Review[],
  filterBusinessIds?: Set<string>
): RatingDistributionPoint[] {
  const relevant = filterBusinessIds
    ? reviews.filter((r) => filterBusinessIds.has(r.businessId))
    : reviews;

  const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of relevant) {
    const clamped = Math.min(5, Math.max(1, Math.round(r.rating)));
    counts[clamped] += 1;
  }

  return [5, 4, 3, 2, 1].map((star) => ({
    stars: `${star} ★`,
    count: counts[star],
  }));
}

export function buildAdMetrics(
  ads: Advertisement[],
  events: AnalyticsEvent[],
  filterBusinessIds?: Set<string>
): { totalImpressions: number; totalClicks: number; ctrPercent: number } {
  const scopedAds = filterBusinessIds
    ? ads.filter((a) => filterBusinessIds.has(a.businessId))
    : ads;

  let extraClicks = 0;
  for (const evt of events) {
    if (evt.eventType === 'ad_click' && (!filterBusinessIds || filterBusinessIds.has(evt.businessId))) {
      extraClicks += 1;
    }
  }

  const baseImpressions = scopedAds.reduce((sum, a) => sum + a.impressions, 0);
  const baseClicks = scopedAds.reduce((sum, a) => sum + a.clicks, 0) + extraClicks;
  const ctrPercent =
    baseImpressions > 0 ? Math.round((baseClicks / baseImpressions) * 1000) / 10 : 0;

  return {
    totalImpressions: baseImpressions,
    totalClicks: baseClicks,
    ctrPercent,
  };
}

export function buildBusinessGrowthSeries(businesses: Business[]): { month: string; count: number }[] {
  const buckets: Record<string, number> = {};
  for (const b of businesses) {
    const ym = (b.createdAt || '2026-11').slice(0, 7);
    buckets[ym] = (buckets[ym] || 0) + 1;
  }
  const sorted = Object.entries(buckets).sort(([a], [b]) => a.localeCompare(b));
  let cumulative = 0;
  return sorted.map(([ym, added]) => {
    cumulative += added;
    const dt = new Date(`${ym}-01T00:00:00Z`);
    const label = Number.isNaN(dt.getTime())
      ? ym
      : dt.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    return { month: label, count: cumulative };
  });
}

export function getOverallAverageRating(businesses: Business[], reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((s, r) => s + r.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

export function getTopRatedBusinesses(businesses: Business[], reviews: Review[], limit = 4): Business[] {
  return businesses
    .filter((b) => b.status === 'approved')
    .sort((a, b) => {
      const ra = getBusinessRatingStats(a.id, reviews);
      const rb = getBusinessRatingStats(b.id, reviews);
      if (rb.averageRating !== ra.averageRating) return rb.averageRating - ra.averageRating;
      return rb.reviewCount - ra.reviewCount;
    })
    .slice(0, limit);
}
