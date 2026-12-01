import {
  buildInitialAnalyticsEvents,
  DEMO_ADS,
  DEMO_BUSINESSES,
  DEMO_CATEGORIES,
  DEMO_NOTIFICATIONS,
  DEMO_OFFERS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
  DEMO_SERVICES,
  DEMO_USERS,
} from '../data/demoSeed';
import type {
  Advertisement,
  AnalyticsEvent,
  Business,
  Category,
  ContactInquiry,
  Favourite,
  NotificationItem,
  Offer,
  Product,
  Review,
  ServiceItem,
  UserProfile,
} from '../types/portal';

const STORAGE_KEY = 'bazaarpulse_demo_workspace_v1';

export interface DemoStoreState {
  users: UserProfile[];
  categories: Category[];
  businesses: Business[];
  products: Product[];
  services: ServiceItem[];
  offers: Offer[];
  ads: Advertisement[];
  reviews: Review[];
  favourites: Favourite[];
  analytics: AnalyticsEvent[];
  notifications: NotificationItem[];
  inquiries: ContactInquiry[];
  recentlyViewedIds: string[];
  activeDemoUserId: string | null;
}

export function createInitialDemoState(): DemoStoreState {
  return {
    users: [...DEMO_USERS],
    categories: [...DEMO_CATEGORIES],
    businesses: [...DEMO_BUSINESSES],
    products: [...DEMO_PRODUCTS],
    services: [...DEMO_SERVICES],
    offers: [...DEMO_OFFERS],
    ads: [...DEMO_ADS],
    reviews: [...DEMO_REVIEWS],
    favourites: [
      {
        id: 'fav_demo_1',
        userId: 'demo_customer_ananya',
        businessId: 'biz_malgudi_kitchen',
        createdAt: '2026-11-20T10:00:00.000Z',
      },
      {
        id: 'fav_demo_2',
        userId: 'demo_customer_ananya',
        businessId: 'biz_deccan_loom',
        createdAt: '2026-11-21T12:00:00.000Z',
      },
    ],
    analytics: buildInitialAnalyticsEvents(),
    notifications: [...DEMO_NOTIFICATIONS],
    inquiries: [],
    recentlyViewedIds: ['biz_malgudi_kitchen', 'biz_deccan_loom', 'biz_nandi_tech'],
    activeDemoUserId: null,
  };
}

export function loadDemoState(): DemoStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    const defaults = createInitialDemoState();
    return {
      users: parsed.users?.length ? parsed.users : defaults.users,
      categories: parsed.categories?.length ? parsed.categories : defaults.categories,
      businesses: parsed.businesses?.length ? parsed.businesses : defaults.businesses,
      products: parsed.products?.length ? parsed.products : defaults.products,
      services: parsed.services?.length ? parsed.services : defaults.services,
      offers: parsed.offers?.length ? parsed.offers : defaults.offers,
      ads: parsed.ads?.length ? parsed.ads : defaults.ads,
      reviews: parsed.reviews?.length ? parsed.reviews : defaults.reviews,
      favourites: Array.isArray(parsed.favourites) ? parsed.favourites : defaults.favourites,
      analytics: parsed.analytics?.length ? parsed.analytics : defaults.analytics,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : defaults.notifications,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      recentlyViewedIds: Array.isArray(parsed.recentlyViewedIds)
        ? parsed.recentlyViewedIds
        : defaults.recentlyViewedIds,
      activeDemoUserId: parsed.activeDemoUserId ?? null,
    };
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: DemoStoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted iframe environments
  }
}

export function resetDemoState(): DemoStoreState {
  const fresh = createInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}
