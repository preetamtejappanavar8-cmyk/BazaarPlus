import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  serverTimestamp,
  Timestamp,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  BLUEPRINT_LIMITS,
  type Advertisement,
  type AnalyticsEvent,
  type Business,
  type Category,
  type Favourite,
  type NotificationItem,
  type Offer,
  type Product,
  type Review,
  type ServiceItem,
  type UserProfile,
  type UserRole,
} from '../types/portal';

let app: FirebaseApp | null = null;
let firestoreInstance: Firestore | null = null;
let authInstance: Auth | null = null;

try {
  if (firebaseConfig?.apiKey && firebaseConfig?.projectId) {
    app = initializeApp(firebaseConfig);
    try {
      firestoreInstance = initializeFirestore(
        app,
        { experimentalForceLongPolling: true },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      firestoreInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
    authInstance = getAuth(app);
  }
} catch (err) {
  console.warn('Firebase initialization skipped; falling back to local demo workspace:', err);
}

export const db = firestoreInstance as Firestore;
export const auth = authInstance as Auth;
const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAPPED_ADMIN_EMAIL = 'preetamtejappanavar4@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function clip(value: string | undefined, max: number): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

export function subscribeToAuth(callback: (user: FirebaseUser | null) => void) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGooglePopup(preferredRole: UserRole = 'customer'): Promise<UserProfile> {
  if (!auth || !db) {
    throw new Error('Firebase Authentication is not configured for this host. Use Demo Mode below.');
  }
  const credential = await signInWithPopup(auth, googleProvider);
  const fbUser = credential.user;
  return ensureUserProfile(fbUser, preferredRole);
}

export async function signOutFirebase(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export async function ensureUserProfile(
  fbUser: FirebaseUser,
  preferredRole: UserRole = 'customer'
): Promise<UserProfile> {
  const path = `users/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        email: data.email,
        phone: data.phone,
        city: data.city,
        role: data.role,
        status: data.status,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    }

    const isAdminEmail = fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL && fbUser.emailVerified;
    const assignedRole: UserRole = isAdminEmail
      ? 'admin'
      : preferredRole === 'owner'
        ? 'owner'
        : 'customer';

    const displayName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Portal User')
      .trim()
      .slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);

    const payload = {
      uid: fbUser.uid,
      displayName: displayName.length >= 2 ? displayName : 'Portal User',
      email: (fbUser.email || '').slice(0, BLUEPRINT_LIMITS.EMAIL_MAX),
      role: assignedRole,
      status: 'active' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', fbUser.uid), payload);

    return {
      uid: payload.uid,
      displayName: payload.displayName,
      email: payload.email,
      role: payload.role,
      status: payload.status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublicCatalogFromFirestore(): Promise<{
  categories: Category[];
  businesses: Business[];
  products: Product[];
  services: ServiceItem[];
  offers: Offer[];
  ads: Advertisement[];
  reviews: Review[];
  analytics: AnalyticsEvent[];
}> {
  try {
    const [catSnap, bizSnap, prodSnap, srvSnap, offSnap, adSnap, revSnap, evtSnap] =
      await Promise.all([
        getDocs(collection(db, 'categories')),
        getDocs(query(collection(db, 'businesses'), where('status', '==', 'approved'))),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'services')),
        getDocs(collection(db, 'offers')),
        getDocs(query(collection(db, 'advertisements'), where('status', '==', 'active'))),
        getDocs(collection(db, 'reviews')),
        getDocs(collection(db, 'analytics')),
      ]);

    return {
      categories: catSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as Category;
      }),
      businesses: bizSnap.docs.map((d) => {
        const x = d.data();
        return {
          ...x,
          id: d.id,
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as Business;
      }),
      products: prodSnap.docs.map((d) => {
        const x = d.data();
        return {
          ...x,
          id: d.id,
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as Product;
      }),
      services: srvSnap.docs.map((d) => {
        const x = d.data();
        return {
          ...x,
          id: d.id,
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as ServiceItem;
      }),
      offers: offSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as Offer;
      }),
      ads: adSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as Advertisement;
      }),
      reviews: revSnap.docs.map((d) => {
        const x = d.data();
        return {
          ...x,
          id: d.id,
          respondedAt: x.respondedAt ? toIso(x.respondedAt) : undefined,
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as Review;
      }),
      analytics: evtSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as AnalyticsEvent;
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'public_catalog');
  }
}

export async function fetchUserPrivateData(
  user: UserProfile
): Promise<{
  favourites: Favourite[];
  notifications: NotificationItem[];
  ownerBusinesses: Business[];
  ownerAds: Advertisement[];
  allUsers: UserProfile[];
  allBusinesses: Business[];
  allAds: Advertisement[];
}> {
  try {
    const [favSnap, notifSnap, ownerBizSnap, ownerAdSnap] = await Promise.all([
      getDocs(query(collection(db, 'favourites'), where('userId', '==', user.uid))),
      getDocs(query(collection(db, 'notifications'), where('userId', '==', user.uid))),
      getDocs(query(collection(db, 'businesses'), where('ownerId', '==', user.uid))),
      getDocs(query(collection(db, 'advertisements'), where('ownerId', '==', user.uid))),
    ]);

    let allUsers: UserProfile[] = [];
    let allBusinesses: Business[] = [];
    let allAds: Advertisement[] = [];

    if (user.role === 'admin' && user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
      const [uSnap, bSnap, aSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'businesses')),
        getDocs(collection(db, 'advertisements')),
      ]);
      allUsers = uSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, createdAt: toIso(x.createdAt), updatedAt: toIso(x.updatedAt) } as UserProfile;
      });
      allBusinesses = bSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt), updatedAt: toIso(x.updatedAt) } as Business;
      });
      allAds = aSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as Advertisement;
      });
    }

    return {
      favourites: favSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as Favourite;
      }),
      notifications: notifSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as NotificationItem;
      }),
      ownerBusinesses: ownerBizSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt), updatedAt: toIso(x.updatedAt) } as Business;
      }),
      ownerAds: ownerAdSnap.docs.map((d) => {
        const x = d.data();
        return { ...x, id: d.id, createdAt: toIso(x.createdAt) } as Advertisement;
      }),
      allUsers,
      allBusinesses,
      allAds,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'user_private');
  }
}

export async function createBusinessInFirestore(business: Business): Promise<void> {
  const path = `businesses/${business.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: business.id,
      ownerId: business.ownerId,
      name: business.name.trim().slice(0, BLUEPRINT_LIMITS.BUSINESS_NAME_MAX),
      description: business.description.trim().slice(0, BLUEPRINT_LIMITS.BUSINESS_DESC_MAX),
      categoryId: business.categoryId,
      categoryName: business.categoryName.slice(0, 80),
      address: business.address.trim().slice(0, BLUEPRINT_LIMITS.ADDRESS_MAX),
      city: business.city.trim().slice(0, 80),
      phone: business.phone.trim().slice(0, BLUEPRINT_LIMITS.PHONE_MAX),
      email: business.email.trim().slice(0, BLUEPRINT_LIMITS.EMAIL_MAX),
      status: business.status,
      isVerified: business.isVerified,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const tagline = clip(business.tagline, 160);
    if (tagline) payload.tagline = tagline;
    const locality = clip(business.locality, 80);
    if (locality) payload.locality = locality;
    const website = clip(business.website, 240);
    if (website) payload.website = website;
    if (business.openingTime) payload.openingTime = business.openingTime.slice(0, 10);
    if (business.closingTime) payload.closingTime = business.closingTime.slice(0, 10);
    if (business.logoUrl) payload.logoUrl = business.logoUrl.slice(0, 500);
    if (business.coverUrl) payload.coverUrl = business.coverUrl.slice(0, 500);
    if (typeof business.lat === 'number') payload.lat = business.lat;
    if (typeof business.lng === 'number') payload.lng = business.lng;

    await setDoc(doc(db, 'businesses', business.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBusinessInFirestore(
  businessId: string,
  updates: Partial<Business>
): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    const allowed: Record<string, unknown> = { updatedAt: serverTimestamp() };
    const stringFields: Array<[keyof Business, number]> = [
      ['name', BLUEPRINT_LIMITS.BUSINESS_NAME_MAX],
      ['tagline', 160],
      ['description', BLUEPRINT_LIMITS.BUSINESS_DESC_MAX],
      ['categoryId', 64],
      ['categoryName', 80],
      ['address', BLUEPRINT_LIMITS.ADDRESS_MAX],
      ['locality', 80],
      ['city', 80],
      ['phone', BLUEPRINT_LIMITS.PHONE_MAX],
      ['email', BLUEPRINT_LIMITS.EMAIL_MAX],
      ['website', 240],
      ['openingTime', 10],
      ['closingTime', 10],
      ['logoUrl', 500],
      ['coverUrl', 500],
    ];
    for (const [key, max] of stringFields) {
      const v = updates[key];
      if (typeof v === 'string' && v.trim()) {
        allowed[key] = v.trim().slice(0, max);
      }
    }
    if (typeof updates.lat === 'number') allowed.lat = updates.lat;
    if (typeof updates.lng === 'number') allowed.lng = updates.lng;
    if (updates.status) allowed.status = updates.status;
    if (typeof updates.isVerified === 'boolean') allowed.isVerified = updates.isVerified;
    if (typeof updates.isFeatured === 'boolean') allowed.isFeatured = updates.isFeatured;

    await updateDoc(doc(db, 'businesses', businessId), allowed);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBusinessInFirestore(businessId: string): Promise<void> {
  const path = `businesses/${businessId}`;
  try {
    await deleteDoc(doc(db, 'businesses', businessId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createProductInFirestore(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: product.id,
      businessId: product.businessId,
      ownerId: product.ownerId,
      name: product.name.trim().slice(0, BLUEPRINT_LIMITS.PRODUCT_NAME_MAX),
      priceInr: Number(product.priceInr),
      inStock: Boolean(product.inStock),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const desc = clip(product.description, 600);
    if (desc) payload.description = desc;
    if (product.imageUrl) payload.imageUrl = product.imageUrl.slice(0, 500);
    await setDoc(doc(db, 'products', product.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createServiceInFirestore(service: ServiceItem): Promise<void> {
  const path = `services/${service.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: service.id,
      businessId: service.businessId,
      ownerId: service.ownerId,
      name: service.name.trim().slice(0, 120),
      priceInr: Number(service.priceInr),
      available: Boolean(service.available),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const desc = clip(service.description, 600);
    if (desc) payload.description = desc;
    const dur = clip(service.durationLabel, 40);
    if (dur) payload.durationLabel = dur;
    await setDoc(doc(db, 'services', service.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteServiceInFirestore(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOfferInFirestore(offer: Offer): Promise<void> {
  const path = `offers/${offer.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: offer.id,
      businessId: offer.businessId,
      ownerId: offer.ownerId,
      title: offer.title.trim().slice(0, BLUEPRINT_LIMITS.OFFER_TITLE_MAX),
      discountPercent: Math.round(offer.discountPercent),
      startDate: offer.startDate.slice(0, 32),
      endDate: offer.endDate.slice(0, 32),
      createdAt: serverTimestamp(),
    };
    const desc = clip(offer.description, 600);
    if (desc) payload.description = desc;
    const code = clip(offer.promoCode, 32);
    if (code) payload.promoCode = code;
    if (offer.imageUrl) payload.imageUrl = offer.imageUrl.slice(0, 500);
    await setDoc(doc(db, 'offers', offer.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteOfferInFirestore(offerId: string): Promise<void> {
  const path = `offers/${offerId}`;
  try {
    await deleteDoc(doc(db, 'offers', offerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createAdInFirestore(ad: Advertisement): Promise<void> {
  const path = `advertisements/${ad.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: ad.id,
      businessId: ad.businessId,
      ownerId: ad.ownerId,
      headline: ad.headline.trim().slice(0, 120),
      placement: ad.placement,
      status: ad.status,
      impressions: 0,
      clicks: 0,
      createdAt: serverTimestamp(),
    };
    const copy = clip(ad.copy, 400);
    if (copy) payload.copy = copy;
    if (ad.imageUrl) payload.imageUrl = ad.imageUrl.slice(0, 500);
    await setDoc(doc(db, 'advertisements', ad.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdStatusInFirestore(
  adId: string,
  status: Advertisement['status']
): Promise<void> {
  const path = `advertisements/${adId}`;
  try {
    await updateDoc(doc(db, 'advertisements', adId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdInFirestore(adId: string): Promise<void> {
  const path = `advertisements/${adId}`;
  try {
    await deleteDoc(doc(db, 'advertisements', adId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createReviewInFirestore(review: Review): Promise<void> {
  const path = `reviews/${review.id}`;
  try {
    await setDoc(doc(db, 'reviews', review.id), {
      id: review.id,
      businessId: review.businessId,
      userId: review.userId,
      userName: review.userName.trim().slice(0, 100),
      rating: Math.round(review.rating),
      comment: review.comment.trim().slice(0, BLUEPRINT_LIMITS.REVIEW_MAX),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function respondToReviewInFirestore(
  reviewId: string,
  ownerResponse: string
): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await updateDoc(doc(db, 'reviews', reviewId), {
      ownerResponse: ownerResponse.trim().slice(0, 800),
      respondedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReviewInFirestore(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleFavouriteInFirestore(
  userId: string,
  businessId: string,
  existingFavId?: string
): Promise<Favourite | null> {
  const favId = existingFavId || `${userId}_${businessId}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  const path = `favourites/${favId}`;
  try {
    if (existingFavId) {
      await deleteDoc(doc(db, 'favourites', existingFavId));
      return null;
    }
    await setDoc(doc(db, 'favourites', favId), {
      id: favId,
      userId,
      businessId,
      createdAt: serverTimestamp(),
    });
    return {
      id: favId,
      userId,
      businessId,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordAnalyticsEventInFirestore(event: AnalyticsEvent): Promise<void> {
  if (!auth.currentUser?.emailVerified) return;
  const path = `analytics/${event.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: event.id,
      eventType: event.eventType,
      businessId: event.businessId,
      dayKey: event.dayKey.slice(0, 16),
      createdAt: serverTimestamp(),
    };
    if (event.categoryId) payload.categoryId = event.categoryId.slice(0, 64);
    if (event.city) payload.city = event.city.slice(0, 80);
    if (event.targetId) payload.targetId = event.targetId.slice(0, 128);
    await setDoc(doc(db, 'analytics', event.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createCategoryInFirestore(category: Category): Promise<void> {
  const path = `categories/${category.id}`;
  try {
    await setDoc(doc(db, 'categories', category.id), {
      id: category.id,
      name: category.name.trim().slice(0, 80),
      slug: category.slug.trim().slice(0, 80),
      description: (category.description || '').trim().slice(0, 300),
      iconName: (category.iconName || 'Store').slice(0, 40),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCategoryInFirestore(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function markNotificationReadInFirestore(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserAccountInFirestore(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'city' | 'role' | 'status'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName) payload.displayName = updates.displayName.slice(0, 100);
    if (updates.phone !== undefined) payload.phone = updates.phone.slice(0, 24);
    if (updates.city !== undefined) payload.city = updates.city.slice(0, 80);
    if (updates.role) payload.role = updates.role;
    if (updates.status) payload.status = updates.status;
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
