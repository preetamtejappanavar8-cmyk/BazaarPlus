import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  createAdInFirestore,
  createBusinessInFirestore,
  createCategoryInFirestore,
  createOfferInFirestore,
  createProductInFirestore,
  createReviewInFirestore,
  createServiceInFirestore,
  deleteAdInFirestore,
  deleteBusinessInFirestore,
  deleteCategoryInFirestore,
  deleteOfferInFirestore,
  deleteProductInFirestore,
  deleteReviewInFirestore,
  deleteServiceInFirestore,
  ensureUserProfile,
  fetchPublicCatalogFromFirestore,
  fetchUserPrivateData,
  markNotificationReadInFirestore,
  recordAnalyticsEventInFirestore,
  respondToReviewInFirestore,
  signInWithGooglePopup,
  signOutFirebase,
  subscribeToAuth,
  testFirestoreConnection,
  toggleFavouriteInFirestore,
  updateAdStatusInFirestore,
  updateBusinessInFirestore,
  updateUserAccountInFirestore,
} from '../services/firebaseService';
import { loadDemoState, resetDemoState, saveDemoState, type DemoStoreState } from '../services/demoStore';
import type {
  Advertisement,
  AnalyticsEvent,
  AnalyticsEventType,
  Business,
  Category,
  ContactInquiry,
  Favourite,
  NotificationItem,
  Offer,
  PageRoute,
  Product,
  Review,
  ServiceItem,
  UserProfile,
  UserRole,
} from '../types/portal';
import { sanitizeId, slugify } from '../utils/formatters';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
}

interface PortalContextValue {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  authMode: 'firebase' | 'demo' | 'guest';
  firebaseConnected: boolean;
  isLoading: boolean;
  currentUser: UserProfile | null;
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
  toasts: ToastMessage[];
  confirmDialog: ConfirmDialogState | null;
  notify: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  requestConfirm: (dialog: ConfirmDialogState) => void;
  closeConfirm: () => void;
  loginWithGoogle: (preferredRole?: UserRole) => Promise<void>;
  loginDemoAccount: (uid: string) => void;
  registerDemoAccount: (input: {
    displayName: string;
    email: string;
    role: 'customer' | 'owner';
    city: string;
    phone: string;
  }) => void;
  logout: () => Promise<void>;
  recordAnalyticsEvent: (eventType: AnalyticsEventType, business: Business, targetId?: string) => void;
  addRecentlyViewed: (businessId: string) => void;
  toggleFavourite: (businessId: string) => Promise<void>;
  createBusiness: (input: Omit<Business, 'id' | 'ownerId' | 'status' | 'isVerified' | 'createdAt' | 'updatedAt'>) => Promise<Business>;
  updateBusiness: (businessId: string, updates: Partial<Business>) => Promise<void>;
  deleteBusiness: (businessId: string) => Promise<void>;
  approveBusiness: (businessId: string) => Promise<void>;
  rejectBusiness: (businessId: string) => Promise<void>;
  toggleBusinessVerified: (businessId: string, nextVal: boolean) => Promise<void>;
  addProduct: (input: Omit<Product, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  addService: (input: Omit<ServiceItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteService: (serviceId: string) => Promise<void>;
  addOffer: (input: Omit<Offer, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  deleteOffer: (offerId: string) => Promise<void>;
  addAdvertisement: (input: Omit<Advertisement, 'id' | 'ownerId' | 'impressions' | 'clicks' | 'createdAt'>) => Promise<void>;
  updateAdStatus: (adId: string, status: Advertisement['status']) => Promise<void>;
  deleteAdvertisement: (adId: string) => Promise<void>;
  submitReview: (businessId: string, rating: number, comment: string) => Promise<void>;
  respondToReview: (reviewId: string, responseText: string) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  addCategory: (name: string, description: string, iconName: string) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  toggleUserStatus: (uid: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  submitContactInquiry: (input: Omit<ContactInquiry, 'id' | 'createdAt'>) => void;
  resetDemoWorkspace: () => void;
  syncDemoCatalogToFirestore: () => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<PageRoute>({ name: 'home' });
  const [demoState, setDemoState] = useState<DemoStoreState>(() => loadDemoState());
  const [firebaseUser, setFirebaseUser] = useState<UserProfile | null>(null);
  const [firebaseConnected, setFirebaseConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  // Cloud-merged state when authenticated via Firebase
  const [cloudCatalogLoaded, setCloudCatalogLoaded] = useState(false);
  const [cloudData, setCloudData] = useState<{
    categories: Category[];
    businesses: Business[];
    products: Product[];
    services: ServiceItem[];
    offers: Offer[];
    ads: Advertisement[];
    reviews: Review[];
    analytics: AnalyticsEvent[];
    favourites: Favourite[];
    notifications: NotificationItem[];
    allUsers: UserProfile[];
  } | null>(null);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = sanitizeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const requestConfirm = useCallback((dialog: ConfirmDialogState) => {
    setConfirmDialog(dialog);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Persist demo workspace updates
  const updateDemo = useCallback((updater: (prev: DemoStoreState) => DemoStoreState) => {
    setDemoState((prev) => {
      const next = updater(prev);
      saveDemoState(next);
      return next;
    });
  }, []);

  // Boot: test Firestore connection and subscribe to Firebase Auth
  useEffect(() => {
    let active = true;
    void testFirestoreConnection().then((ok) => {
      if (active) setFirebaseConnected(ok);
    });

    const unsub = subscribeToAuth(async (fbUser) => {
      if (!active) return;
      if (!fbUser) {
        setFirebaseUser(null);
        setCloudCatalogLoaded(false);
        setCloudData(null);
        setIsLoading(false);
        return;
      }

      try {
        const profile = await ensureUserProfile(fbUser);
        if (!active) return;
        setFirebaseUser(profile);

        const [pub, priv] = await Promise.all([
          fetchPublicCatalogFromFirestore(),
          fetchUserPrivateData(profile),
        ]);
        if (!active) return;

        // Merge owner/admin businesses seamlessly if Firestore has records
        const bizMap: Record<string, Business> = {};
        for (const b of pub.businesses) bizMap[b.id] = b;
        for (const b of priv.ownerBusinesses) bizMap[b.id] = b;
        for (const b of priv.allBusinesses) bizMap[b.id] = b;

        const adMap: Record<string, Advertisement> = {};
        for (const a of pub.ads) adMap[a.id] = a;
        for (const a of priv.ownerAds) adMap[a.id] = a;
        for (const a of priv.allAds) adMap[a.id] = a;

        const hasCloudCatalog = Object.keys(bizMap).length > 0;
        setCloudCatalogLoaded(hasCloudCatalog);
        setCloudData({
          categories: pub.categories,
          businesses: Object.values(bizMap),
          products: pub.products,
          services: pub.services,
          offers: pub.offers,
          ads: Object.values(adMap),
          reviews: pub.reviews,
          analytics: pub.analytics,
          favourites: priv.favourites,
          notifications: priv.notifications,
          allUsers: priv.allUsers.length ? priv.allUsers : [profile],
        });
      } catch (err) {
        console.error('Firebase sync warning:', err);
      } finally {
        if (active) setIsLoading(false);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const authMode: PortalContextValue['authMode'] = firebaseUser
    ? 'firebase'
    : demoState.activeDemoUserId
      ? 'demo'
      : 'guest';

  const currentUser = useMemo(() => {
    if (firebaseUser) return firebaseUser;
    if (demoState.activeDemoUserId) {
      return demoState.users.find((u) => u.uid === demoState.activeDemoUserId) || null;
    }
    return null;
  }, [firebaseUser, demoState.activeDemoUserId, demoState.users]);

  // Use live Firestore catalog when authenticated AND Firestore has catalog records;
  // otherwise seamlessly serve the rich Demo Workspace catalog while keeping Firebase user profile active.
  const useCloudCatalog = Boolean(firebaseUser && cloudCatalogLoaded && cloudData);

  const users = useCloudCatalog && cloudData ? cloudData.allUsers : demoState.users;
  const categories = useCloudCatalog && cloudData?.categories.length ? cloudData.categories : demoState.categories;
  const businesses = useCloudCatalog && cloudData ? cloudData.businesses : demoState.businesses;
  const products = useCloudCatalog && cloudData ? cloudData.products : demoState.products;
  const services = useCloudCatalog && cloudData ? cloudData.services : demoState.services;
  const offers = useCloudCatalog && cloudData ? cloudData.offers : demoState.offers;
  const ads = useCloudCatalog && cloudData ? cloudData.ads : demoState.ads;
  const reviews = useCloudCatalog && cloudData ? cloudData.reviews : demoState.reviews;
  const favourites =
    firebaseUser && cloudData
      ? cloudData.favourites
      : demoState.favourites.filter((f) => !currentUser || f.userId === currentUser.uid);
  const analytics = useCloudCatalog && cloudData?.analytics.length ? cloudData.analytics : demoState.analytics;
  const notifications =
    firebaseUser && cloudData
      ? cloudData.notifications
      : demoState.notifications.filter((n) => currentUser && n.userId === currentUser.uid);

  const loginWithGoogle = useCallback(
    async (preferredRole: UserRole = 'customer') => {
      try {
        setIsLoading(true);
        const profile = await signInWithGooglePopup(preferredRole);
        setFirebaseUser(profile);
        updateDemo((prev) => ({ ...prev, activeDemoUserId: null }));
        notify('success', `Signed in as ${profile.displayName} (${profile.role}).`);
        if (profile.role === 'admin') navigate({ name: 'admin-dashboard' });
        else if (profile.role === 'owner') navigate({ name: 'owner-dashboard' });
        else navigate({ name: 'discover' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
        notify('error', msg);
      } finally {
        setIsLoading(false);
      }
    },
    [navigate, notify, updateDemo]
  );

  const loginDemoAccount = useCallback(
    (uid: string) => {
      const target = demoState.users.find((u) => u.uid === uid);
      if (!target) return;
      if (target.status === 'suspended') {
        notify('error', 'This account has been suspended by the administrator.');
        return;
      }
      updateDemo((prev) => ({ ...prev, activeDemoUserId: uid }));
      notify('success', `Switched to Demo ${target.role}: ${target.displayName}`);
      if (target.role === 'admin') navigate({ name: 'admin-dashboard' });
      else if (target.role === 'owner') navigate({ name: 'owner-dashboard' });
      else navigate({ name: 'discover' });
    },
    [demoState.users, navigate, notify, updateDemo]
  );

  const registerDemoAccount = useCallback(
    (input: {
      displayName: string;
      email: string;
      role: 'customer' | 'owner';
      city: string;
      phone: string;
    }) => {
      const existing = demoState.users.find(
        (u) => u.email.toLowerCase() === input.email.trim().toLowerCase()
      );
      if (existing) {
        notify('error', 'An account with this email already exists in the demo workspace.');
        return;
      }
      const now = new Date().toISOString();
      const newUser: UserProfile = {
        uid: sanitizeId('demo_user'),
        displayName: input.displayName.trim(),
        email: input.email.trim().toLowerCase(),
        city: input.city.trim(),
        phone: input.phone.trim(),
        role: input.role,
        status: 'active',
        isDemo: true,
        createdAt: now,
        updatedAt: now,
      };
      updateDemo((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        activeDemoUserId: newUser.uid,
        notifications: [
          {
            id: sanitizeId('notif'),
            userId: newUser.uid,
            title: 'Welcome to BazaarPulse',
            message:
              newUser.role === 'owner'
                ? 'Create your business profile from the Business Owner Dashboard.'
                : 'Explore verified local shops, bookmark favourites, and unlock neighbourhood offers.',
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
      }));
      notify('success', `Demo account created for ${newUser.displayName}.`);
      navigate({ name: newUser.role === 'owner' ? 'owner-dashboard' : 'discover' });
    },
    [demoState.users, navigate, notify, updateDemo]
  );

  const logout = useCallback(async () => {
    if (firebaseUser) {
      await signOutFirebase();
      setFirebaseUser(null);
    }
    updateDemo((prev) => ({ ...prev, activeDemoUserId: null }));
    notify('info', 'Signed out successfully.');
    navigate({ name: 'home' });
  }, [firebaseUser, navigate, notify, updateDemo]);

  const recordAnalyticsEvent = useCallback(
    (eventType: AnalyticsEventType, business: Business, targetId?: string) => {
      const now = new Date();
      const evt: AnalyticsEvent = {
        id: sanitizeId('evt'),
        eventType,
        businessId: business.id,
        categoryId: business.categoryId,
        city: business.city,
        targetId,
        dayKey: now.toISOString().slice(0, 10),
        createdAt: now.toISOString(),
      };

      if (useCloudCatalog && firebaseUser) {
        setCloudData((prev) =>
          prev ? { ...prev, analytics: [...prev.analytics, evt] } : prev
        );
        void recordAnalyticsEventInFirestore(evt).catch(() => {});
      } else {
        updateDemo((prev) => ({
          ...prev,
          analytics: [...prev.analytics, evt],
        }));
      }
    },
    [firebaseUser, updateDemo, useCloudCatalog]
  );

  const addRecentlyViewed = useCallback(
    (businessId: string) => {
      updateDemo((prev) => ({
        ...prev,
        recentlyViewedIds: [
          businessId,
          ...prev.recentlyViewedIds.filter((id) => id !== businessId),
        ].slice(0, 6),
      }));
    },
    [updateDemo]
  );

  const toggleFavourite = useCallback(
    async (businessId: string) => {
      if (!currentUser) {
        notify('info', 'Sign in to save favourite local businesses.');
        navigate({ name: 'auth', mode: 'login' });
        return;
      }

      const existingFav = favourites.find(
        (f) => f.userId === currentUser.uid && f.businessId === businessId
      );

      if (firebaseUser) {
        const result = await toggleFavouriteInFirestore(
          firebaseUser.uid,
          businessId,
          existingFav?.id
        );
        setCloudData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            favourites: result
              ? [...prev.favourites, result]
              : prev.favourites.filter((f) => f.id !== existingFav?.id),
          };
        });
        notify('success', result ? 'Added to saved businesses.' : 'Removed from saved businesses.');
      } else {
        updateDemo((prev) => {
          const exists = prev.favourites.find(
            (f) => f.userId === currentUser.uid && f.businessId === businessId
          );
          if (exists) {
            return {
              ...prev,
              favourites: prev.favourites.filter((f) => f.id !== exists.id),
            };
          }
          const created: Favourite = {
            id: sanitizeId('fav'),
            userId: currentUser.uid,
            businessId,
            createdAt: new Date().toISOString(),
          };
          return { ...prev, favourites: [...prev.favourites, created] };
        });
        notify(
          'success',
          existingFav ? 'Removed from saved businesses.' : 'Added to saved businesses.'
        );
      }
    },
    [currentUser, favourites, firebaseUser, navigate, notify, updateDemo]
  );

  const createBusiness = useCallback(
    async (
      input: Omit<Business, 'id' | 'ownerId' | 'status' | 'isVerified' | 'createdAt' | 'updatedAt'>
    ): Promise<Business> => {
      if (!currentUser) throw new Error('Authentication required.');
      const now = new Date().toISOString();
      const newBiz: Business = {
        ...input,
        id: sanitizeId('biz'),
        ownerId: currentUser.uid,
        status: currentUser.role === 'admin' ? 'approved' : 'pending',
        isVerified: currentUser.role === 'admin',
        isFeatured: false,
        isDemo: authMode === 'demo',
        createdAt: now,
        updatedAt: now,
      };

      if (useCloudCatalog && firebaseUser) {
        await createBusinessInFirestore(newBiz);
        setCloudData((prev) =>
          prev ? { ...prev, businesses: [newBiz, ...prev.businesses] } : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          businesses: [newBiz, ...prev.businesses],
          notifications: [
            {
              id: sanitizeId('notif'),
              userId: 'demo_admin_vikram',
              title: 'New Business Submission',
              message: `${newBiz.name} (${newBiz.city}) is awaiting approval.`,
              isRead: false,
              createdAt: now,
            },
            ...prev.notifications,
          ],
        }));
      }
      notify(
        'success',
        newBiz.status === 'approved'
          ? `${newBiz.name} published to directory.`
          : `${newBiz.name} submitted for admin approval.`
      );
      return newBiz;
    },
    [authMode, currentUser, firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const updateBusiness = useCallback(
    async (businessId: string, updates: Partial<Business>) => {
      if (useCloudCatalog && firebaseUser) {
        await updateBusinessInFirestore(businessId, updates);
        setCloudData((prev) =>
          prev
            ? {
                ...prev,
                businesses: prev.businesses.map((b) =>
                  b.id === businessId ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
                ),
              }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          businesses: prev.businesses.map((b) =>
            b.id === businessId ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b
          ),
        }));
      }
      notify('success', 'Business profile updated.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteBusiness = useCallback(
    async (businessId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteBusinessInFirestore(businessId);
        setCloudData((prev) =>
          prev
            ? {
                ...prev,
                businesses: prev.businesses.filter((b) => b.id !== businessId),
                products: prev.products.filter((p) => p.businessId !== businessId),
                services: prev.services.filter((s) => s.businessId !== businessId),
                offers: prev.offers.filter((o) => o.businessId !== businessId),
                ads: prev.ads.filter((a) => a.businessId !== businessId),
              }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          businesses: prev.businesses.filter((b) => b.id !== businessId),
          products: prev.products.filter((p) => p.businessId !== businessId),
          services: prev.services.filter((s) => s.businessId !== businessId),
          offers: prev.offers.filter((o) => o.businessId !== businessId),
          ads: prev.ads.filter((a) => a.businessId !== businessId),
        }));
      }
      notify('info', 'Business listing removed.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const approveBusiness = useCallback(
    async (businessId: string) => {
      await updateBusiness(businessId, { status: 'approved', isVerified: true });
    },
    [updateBusiness]
  );

  const rejectBusiness = useCallback(
    async (businessId: string) => {
      await updateBusiness(businessId, { status: 'rejected', isVerified: false });
    },
    [updateBusiness]
  );

  const toggleBusinessVerified = useCallback(
    async (businessId: string, nextVal: boolean) => {
      await updateBusiness(businessId, { isVerified: nextVal });
    },
    [updateBusiness]
  );

  const addProduct = useCallback(
    async (input: Omit<Product, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const item: Product = {
        ...input,
        id: sanitizeId('prod'),
        ownerId: currentUser.uid,
        createdAt: now,
        updatedAt: now,
      };
      if (useCloudCatalog && firebaseUser) {
        await createProductInFirestore(item);
        setCloudData((prev) => (prev ? { ...prev, products: [item, ...prev.products] } : prev));
      } else {
        updateDemo((prev) => ({ ...prev, products: [item, ...prev.products] }));
      }
      notify('success', `Product "${item.name}" added.`);
    },
    [currentUser, firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteProductInFirestore(productId);
        setCloudData((prev) =>
          prev ? { ...prev, products: prev.products.filter((p) => p.id !== productId) } : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          products: prev.products.filter((p) => p.id !== productId),
        }));
      }
      notify('info', 'Product deleted.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const addService = useCallback(
    async (input: Omit<ServiceItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => {
      if (!currentUser) return;
      const now = new Date().toISOString();
      const item: ServiceItem = {
        ...input,
        id: sanitizeId('srv'),
        ownerId: currentUser.uid,
        createdAt: now,
        updatedAt: now,
      };
      if (useCloudCatalog && firebaseUser) {
        await createServiceInFirestore(item);
        setCloudData((prev) => (prev ? { ...prev, services: [item, ...prev.services] } : prev));
      } else {
        updateDemo((prev) => ({ ...prev, services: [item, ...prev.services] }));
      }
      notify('success', `Service "${item.name}" added.`);
    },
    [currentUser, firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteService = useCallback(
    async (serviceId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteServiceInFirestore(serviceId);
        setCloudData((prev) =>
          prev ? { ...prev, services: prev.services.filter((s) => s.id !== serviceId) } : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          services: prev.services.filter((s) => s.id !== serviceId),
        }));
      }
      notify('info', 'Service deleted.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const addOffer = useCallback(
    async (input: Omit<Offer, 'id' | 'ownerId' | 'createdAt'>) => {
      if (!currentUser) return;
      const item: Offer = {
        ...input,
        id: sanitizeId('off'),
        ownerId: currentUser.uid,
        createdAt: new Date().toISOString(),
      };
      if (useCloudCatalog && firebaseUser) {
        await createOfferInFirestore(item);
        setCloudData((prev) => (prev ? { ...prev, offers: [item, ...prev.offers] } : prev));
      } else {
        updateDemo((prev) => ({ ...prev, offers: [item, ...prev.offers] }));
      }
      notify('success', `Offer "${item.title}" published.`);
    },
    [currentUser, firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteOffer = useCallback(
    async (offerId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteOfferInFirestore(offerId);
        setCloudData((prev) =>
          prev ? { ...prev, offers: prev.offers.filter((o) => o.id !== offerId) } : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          offers: prev.offers.filter((o) => o.id !== offerId),
        }));
      }
      notify('info', 'Offer removed.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const addAdvertisement = useCallback(
    async (
      input: Omit<Advertisement, 'id' | 'ownerId' | 'impressions' | 'clicks' | 'createdAt'>
    ) => {
      if (!currentUser) return;
      const item: Advertisement = {
        ...input,
        id: sanitizeId('ad'),
        ownerId: currentUser.uid,
        impressions: 0,
        clicks: 0,
        createdAt: new Date().toISOString(),
      };
      if (useCloudCatalog && firebaseUser) {
        await createAdInFirestore(item);
        setCloudData((prev) => (prev ? { ...prev, ads: [item, ...prev.ads] } : prev));
      } else {
        updateDemo((prev) => ({ ...prev, ads: [item, ...prev.ads] }));
      }
      notify('success', `Campaign "${item.headline}" launched.`);
    },
    [currentUser, firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const updateAdStatus = useCallback(
    async (adId: string, status: Advertisement['status']) => {
      if (useCloudCatalog && firebaseUser) {
        await updateAdStatusInFirestore(adId, status);
        setCloudData((prev) =>
          prev
            ? { ...prev, ads: prev.ads.map((a) => (a.id === adId ? { ...a, status } : a)) }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          ads: prev.ads.map((a) => (a.id === adId ? { ...a, status } : a)),
        }));
      }
      notify('info', `Advertisement marked ${status}.`);
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteAdvertisement = useCallback(
    async (adId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteAdInFirestore(adId);
        setCloudData((prev) =>
          prev ? { ...prev, ads: prev.ads.filter((a) => a.id !== adId) } : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          ads: prev.ads.filter((a) => a.id !== adId),
        }));
      }
      notify('info', 'Advertisement deleted.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const submitReview = useCallback(
    async (businessId: string, rating: number, comment: string) => {
      if (!currentUser) {
        notify('info', 'Please sign in to submit a customer review.');
        navigate({ name: 'auth', mode: 'login' });
        return;
      }

      const duplicate = reviews.find(
        (r) => r.businessId === businessId && r.userId === currentUser.uid
      );
      if (duplicate) {
        notify('error', 'You have already reviewed this business.');
        return;
      }

      const deterministicId = `${businessId}_${currentUser.uid}`.replace(/[^a-zA-Z0-9_-]/g, '_');
      const now = new Date().toISOString();
      const review: Review = {
        id: deterministicId,
        businessId,
        userId: currentUser.uid,
        userName: currentUser.displayName,
        rating,
        comment: comment.trim(),
        createdAt: now,
        updatedAt: now,
      };

      if (useCloudCatalog && firebaseUser) {
        await createReviewInFirestore(review);
        setCloudData((prev) => (prev ? { ...prev, reviews: [review, ...prev.reviews] } : prev));
      } else {
        updateDemo((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
      }
      notify('success', 'Thank you! Your review has been published.');
    },
    [currentUser, firebaseUser, navigate, notify, reviews, updateDemo, useCloudCatalog]
  );

  const respondToReview = useCallback(
    async (reviewId: string, responseText: string) => {
      const now = new Date().toISOString();
      if (useCloudCatalog && firebaseUser) {
        await respondToReviewInFirestore(reviewId, responseText);
        setCloudData((prev) =>
          prev
            ? {
                ...prev,
                reviews: prev.reviews.map((r) =>
                  r.id === reviewId
                    ? { ...r, ownerResponse: responseText.trim(), respondedAt: now, updatedAt: now }
                    : r
                ),
              }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          reviews: prev.reviews.map((r) =>
            r.id === reviewId
              ? { ...r, ownerResponse: responseText.trim(), respondedAt: now, updatedAt: now }
              : r
          ),
        }));
      }
      notify('success', 'Owner response posted.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteReviewInFirestore(reviewId);
        setCloudData((prev) =>
          prev ? { ...prev, reviews: prev.reviews.filter((r) => r.id !== reviewId) } : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          reviews: prev.reviews.filter((r) => r.id !== reviewId),
        }));
      }
      notify('info', 'Review removed.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const addCategory = useCallback(
    async (name: string, description: string, iconName: string) => {
      const cat: Category = {
        id: sanitizeId('cat'),
        name: name.trim(),
        slug: slugify(name),
        description: description.trim(),
        iconName: iconName || 'Store',
        createdAt: new Date().toISOString(),
      };
      if (useCloudCatalog && firebaseUser) {
        await createCategoryInFirestore(cat);
        setCloudData((prev) =>
          prev ? { ...prev, categories: [...prev.categories, cat] } : prev
        );
      } else {
        updateDemo((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
      }
      notify('success', `Category "${cat.name}" created.`);
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (useCloudCatalog && firebaseUser) {
        await deleteCategoryInFirestore(categoryId);
        setCloudData((prev) =>
          prev
            ? { ...prev, categories: prev.categories.filter((c) => c.id !== categoryId) }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          categories: prev.categories.filter((c) => c.id !== categoryId),
        }));
      }
      notify('info', 'Category deleted.');
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog]
  );

  const toggleUserStatus = useCallback(
    async (uid: string) => {
      const target = users.find((u) => u.uid === uid);
      if (!target) return;
      const nextStatus = target.status === 'active' ? 'suspended' : 'active';
      if (useCloudCatalog && firebaseUser) {
        await updateUserAccountInFirestore(uid, { status: nextStatus });
        setCloudData((prev) =>
          prev
            ? {
                ...prev,
                allUsers: prev.allUsers.map((u) =>
                  u.uid === uid ? { ...u, status: nextStatus } : u
                ),
              }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          users: prev.users.map((u) => (u.uid === uid ? { ...u, status: nextStatus } : u)),
        }));
      }
      notify('info', `User ${target.displayName} marked ${nextStatus}.`);
    },
    [firebaseUser, notify, updateDemo, useCloudCatalog, users]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      if (firebaseUser && cloudData) {
        await markNotificationReadInFirestore(notificationId);
        setCloudData((prev) =>
          prev
            ? {
                ...prev,
                notifications: prev.notifications.map((n) =>
                  n.id === notificationId ? { ...n, isRead: true } : n
                ),
              }
            : prev
        );
      } else {
        updateDemo((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          ),
        }));
      }
    },
    [cloudData, firebaseUser, updateDemo]
  );

  const submitContactInquiry = useCallback(
    (input: Omit<ContactInquiry, 'id' | 'createdAt'>) => {
      const inquiry: ContactInquiry = {
        ...input,
        id: sanitizeId('inq'),
        createdAt: new Date().toISOString(),
      };
      updateDemo((prev) => ({
        ...prev,
        inquiries: [inquiry, ...prev.inquiries],
      }));
      notify('success', `Message sent to ${input.businessName}.`);
    },
    [notify, updateDemo]
  );

  const resetDemoWorkspace = useCallback(() => {
    const fresh = resetDemoState();
    setDemoState(fresh);
    notify('info', 'Demo workspace restored to initial Indian sample catalog.');
  }, [notify]);

  const syncDemoCatalogToFirestore = useCallback(async () => {
    if (!firebaseUser || firebaseUser.email !== BOOTSTRAPPED_ADMIN_EMAIL) {
      notify('error', 'Sign in with the administrator Google account to seed Firestore.');
      return;
    }
    try {
      setIsLoading(true);
      await Promise.all([
        ...demoState.categories.map((c) => createCategoryInFirestore(c)),
        ...demoState.businesses.map((b) => createBusinessInFirestore(b)),
        ...demoState.products.map((p) => createProductInFirestore(p)),
        ...demoState.services.map((s) => createServiceInFirestore(s)),
        ...demoState.offers.map((o) => createOfferInFirestore(o)),
        ...demoState.ads.map((a) => createAdInFirestore(a)),
        ...demoState.reviews.map((r) => createReviewInFirestore(r)),
      ]);
      const [pub, priv] = await Promise.all([
        fetchPublicCatalogFromFirestore(),
        fetchUserPrivateData(firebaseUser),
      ]);
      setCloudCatalogLoaded(true);
      setCloudData({
        categories: pub.categories,
        businesses: priv.allBusinesses.length ? priv.allBusinesses : pub.businesses,
        products: pub.products,
        services: pub.services,
        offers: pub.offers,
        ads: priv.allAds.length ? priv.allAds : pub.ads,
        reviews: pub.reviews,
        analytics: pub.analytics,
        favourites: priv.favourites,
        notifications: priv.notifications,
        allUsers: priv.allUsers,
      });
      notify('success', 'Sample catalog synced to Cloud Firestore.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to sync catalog.');
    } finally {
      setIsLoading(false);
    }
  }, [demoState, firebaseUser, notify]);

  return (
    <PortalContext.Provider
      value={{
        route,
        navigate,
        authMode,
        firebaseConnected,
        isLoading,
        currentUser,
        users,
        categories,
        businesses,
        products,
        services,
        offers,
        ads,
        reviews,
        favourites,
        analytics,
        notifications,
        inquiries: demoState.inquiries,
        recentlyViewedIds: demoState.recentlyViewedIds,
        toasts,
        confirmDialog,
        notify,
        dismissToast,
        requestConfirm,
        closeConfirm,
        loginWithGoogle,
        loginDemoAccount,
        registerDemoAccount,
        logout,
        recordAnalyticsEvent,
        addRecentlyViewed,
        toggleFavourite,
        createBusiness,
        updateBusiness,
        deleteBusiness,
        approveBusiness,
        rejectBusiness,
        toggleBusinessVerified,
        addProduct,
        deleteProduct,
        addService,
        deleteService,
        addOffer,
        deleteOffer,
        addAdvertisement,
        updateAdStatus,
        deleteAdvertisement,
        submitReview,
        respondToReview,
        deleteReview,
        addCategory,
        deleteCategory,
        toggleUserStatus,
        markNotificationRead,
        submitContactInquiry,
        resetDemoWorkspace,
        syncDemoCatalogToFirestore,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
