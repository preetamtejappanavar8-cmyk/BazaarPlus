export type UserRole = 'customer' | 'owner' | 'admin';

export type BusinessStatus = 'pending' | 'approved' | 'rejected';

export type AdPlacement = 'homepage_spotlight' | 'discovery_banner' | 'category_featured';
export type AdStatus = 'active' | 'paused' | 'flagged';

export type AnalyticsEventType =
  | 'profile_view'
  | 'search_impression'
  | 'product_view'
  | 'ad_click'
  | 'contact_click';

export const BLUEPRINT_LIMITS = {
  DISPLAY_NAME_MIN: 2,
  DISPLAY_NAME_MAX: 100,
  BUSINESS_NAME_MIN: 2,
  BUSINESS_NAME_MAX: 120,
  BUSINESS_DESC_MIN: 10,
  BUSINESS_DESC_MAX: 2000,
  ADDRESS_MIN: 5,
  ADDRESS_MAX: 240,
  PHONE_MIN: 6,
  PHONE_MAX: 24,
  EMAIL_MAX: 160,
  PRODUCT_NAME_MAX: 120,
  OFFER_TITLE_MAX: 120,
  REVIEW_MIN: 5,
  REVIEW_MAX: 1000,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  SLUG_PATTERN: /^[a-z0-9-]+$/,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  city?: string;
  role: UserRole;
  status: 'active' | 'suspended';
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconName?: string;
  createdAt: string;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  tagline?: string;
  description: string;
  categoryId: string;
  categoryName: string;
  address: string;
  locality?: string;
  city: string;
  phone: string;
  email: string;
  website?: string;
  openingTime?: string;
  closingTime?: string;
  logoUrl?: string;
  coverUrl?: string;
  lat?: number;
  lng?: number;
  status: BusinessStatus;
  isVerified: boolean;
  isFeatured?: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  businessId: string;
  ownerId: string;
  name: string;
  description?: string;
  priceInr: number;
  imageUrl?: string;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  businessId: string;
  ownerId: string;
  name: string;
  description?: string;
  priceInr: number;
  durationLabel?: string;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Offer {
  id: string;
  businessId: string;
  ownerId: string;
  title: string;
  description?: string;
  discountPercent: number;
  promoCode?: string;
  imageUrl?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Advertisement {
  id: string;
  businessId: string;
  ownerId: string;
  headline: string;
  copy?: string;
  placement: AdPlacement;
  imageUrl?: string;
  status: AdStatus;
  impressions: number;
  clicks: number;
  createdAt: string;
}

export interface Review {
  id: string;
  businessId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  ownerResponse?: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Favourite {
  id: string;
  userId: string;
  businessId: string;
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  businessId: string;
  categoryId?: string;
  city?: string;
  targetId?: string;
  dayKey: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  businessId: string;
  businessName: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  message: string;
  createdAt: string;
}

export type PageRoute =
  | { name: 'home' }
  | { name: 'discover'; categoryId?: string; city?: string; query?: string }
  | { name: 'business'; businessId: string }
  | { name: 'offers' }
  | { name: 'analytics' }
  | { name: 'owner-dashboard'; tab?: OwnerDashboardTab }
  | { name: 'admin-dashboard'; tab?: AdminDashboardTab }
  | { name: 'saved' }
  | { name: 'about' }
  | { name: 'auth'; mode?: 'login' | 'register' };

export type OwnerDashboardTab =
  | 'overview'
  | 'profile'
  | 'catalog'
  | 'offers'
  | 'ads'
  | 'reviews'
  | 'analytics'
  | 'settings';

export type AdminDashboardTab =
  | 'overview'
  | 'businesses'
  | 'users'
  | 'categories'
  | 'ads'
  | 'reviews'
  | 'analytics';
