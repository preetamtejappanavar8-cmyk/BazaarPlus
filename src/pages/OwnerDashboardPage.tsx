import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Briefcase,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Settings,
  Tag,
  Trash2,
} from 'lucide-react';
import { AiAssistantPanel } from '../components/AiAssistantPanel';
import { usePortal } from '../context/PortalContext';
import type { AdPlacement, Business, OwnerDashboardTab } from '../types/portal';
import {
  buildAdMetrics,
  buildDailyAnalyticsSeries,
  buildPopularProducts,
  buildRatingDistribution,
} from '../utils/analyticsEngine';
import {
  formatDateShort,
  formatInr,
  isOfferActive,
  isValidIndianPhone,
} from '../utils/formatters';

export function OwnerDashboardPage({ initialTab }: { initialTab?: OwnerDashboardTab }) {
  const {
    currentUser,
    businesses,
    categories,
    products,
    services,
    offers,
    ads,
    reviews,
    analytics,
    navigate,
    logout,
    createBusiness,
    updateBusiness,
    deleteBusiness,
    addProduct,
    deleteProduct,
    addService,
    deleteService,
    addOffer,
    deleteOffer,
    addAdvertisement,
    updateAdStatus,
    deleteAdvertisement,
    respondToReview,
    requestConfirm,
    notify,
  } = usePortal();

  const [tab, setTab] = useState<OwnerDashboardTab>(initialTab || 'overview');

  const ownerBusinesses = useMemo(
    () => (currentUser ? businesses.filter((b) => b.ownerId === currentUser.uid) : []),
    [businesses, currentUser]
  );

  const [selectedBizId, setSelectedBizId] = useState<string>(ownerBusinesses[0]?.id || '');

  const activeBiz: Business | undefined =
    ownerBusinesses.find((b) => b.id === selectedBizId) || ownerBusinesses[0];

  const ownerBizIds = useMemo(
    () => new Set(ownerBusinesses.map((b) => b.id)),
    [ownerBusinesses]
  );

  // Scoped metrics from real recorded events
  const scopedEvents = useMemo(
    () => analytics.filter((e) => ownerBizIds.has(e.businessId)),
    [analytics, ownerBizIds]
  );
  const dailySeries = useMemo(
    () => buildDailyAnalyticsSeries(analytics, ownerBizIds),
    [analytics, ownerBizIds]
  );
  const popularProds = useMemo(
    () => buildPopularProducts(analytics, products, ownerBusinesses, ownerBizIds),
    [analytics, products, ownerBusinesses, ownerBizIds]
  );
  const ownerReviews = useMemo(
    () => reviews.filter((r) => ownerBizIds.has(r.businessId)),
    [reviews, ownerBizIds]
  );
  const ratingDist = useMemo(
    () => buildRatingDistribution(reviews, ownerBizIds),
    [reviews, ownerBizIds]
  );
  const adMetrics = useMemo(
    () => buildAdMetrics(ads, analytics, ownerBizIds),
    [ads, analytics, ownerBizIds]
  );

  const profileViewsCount = scopedEvents.filter((e) => e.eventType === 'profile_view').length;
  const searchesCount = scopedEvents.filter((e) => e.eventType === 'search_impression').length;
  const productViewsCount = scopedEvents.filter((e) => e.eventType === 'product_view').length;
  const avgRating =
    ownerReviews.length > 0
      ? (ownerReviews.reduce((s, r) => s + r.rating, 0) / ownerReviews.length).toFixed(1)
      : '—';

  // Form states
  const [creatingNewBiz, setCreatingNewBiz] = useState(ownerBusinesses.length === 0);
  const [bizForm, setBizForm] = useState({
    name: activeBiz?.name || '',
    tagline: activeBiz?.tagline || '',
    description: activeBiz?.description || '',
    categoryId: activeBiz?.categoryId || categories[0]?.id || '',
    address: activeBiz?.address || '',
    locality: activeBiz?.locality || '',
    city: activeBiz?.city || 'Bengaluru',
    phone: activeBiz?.phone || '+91 ',
    email: activeBiz?.email || currentUser?.email || '',
    website: activeBiz?.website || '',
    openingTime: activeBiz?.openingTime || '09:00',
    closingTime: activeBiz?.closingTime || '21:00',
  });

  const [prodForm, setProdForm] = useState({ name: '', description: '', priceInr: '' });
  const [srvForm, setSrvForm] = useState({
    name: '',
    description: '',
    priceInr: '',
    durationLabel: '45 mins',
  });
  const [offerForm, setOfferForm] = useState({
    title: '',
    description: '',
    discountPercent: '15',
    promoCode: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '2027-02-28',
  });
  const [adForm, setAdForm] = useState<{
    headline: string;
    copy: string;
    placement: AdPlacement;
  }>({
    headline: '',
    copy: '',
    placement: 'homepage_spotlight',
  });
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  if (!currentUser || (currentUser.role !== 'owner' && currentUser.role !== 'admin')) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="font-display text-2xl font-bold text-[#14213D]">
            Business Owner Access Required
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Sign in with a Business Owner account (or switch to Demo Owner in the Sign In page) to manage storefronts, products, offers, and analytics.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'auth', mode: 'login' })}
            className="mt-6 px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold hover:bg-[#2563EB]"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const loadBizIntoForm = (b?: Business) => {
    setBizForm({
      name: b?.name || '',
      tagline: b?.tagline || '',
      description: b?.description || '',
      categoryId: b?.categoryId || categories[0]?.id || '',
      address: b?.address || '',
      locality: b?.locality || '',
      city: b?.city || 'Bengaluru',
      phone: b?.phone || '+91 ',
      email: b?.email || currentUser.email,
      website: b?.website || '',
      openingTime: b?.openingTime || '09:00',
      closingTime: b?.closingTime || '21:00',
    });
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bizForm.name.trim().length < 2 || bizForm.description.trim().length < 10) {
      notify('error', 'Business name (min 2 chars) and description (min 10 chars) are required.');
      return;
    }
    if (!isValidIndianPhone(bizForm.phone)) {
      notify('error', 'Please provide a valid Indian phone number (+91 format).');
      return;
    }
    const cat = categories.find((c) => c.id === bizForm.categoryId) || categories[0];

    if (creatingNewBiz || !activeBiz) {
      const created = await createBusiness({
        name: bizForm.name.trim(),
        tagline: bizForm.tagline.trim(),
        description: bizForm.description.trim(),
        categoryId: cat.id,
        categoryName: cat.name,
        address: bizForm.address.trim(),
        locality: bizForm.locality.trim(),
        city: bizForm.city.trim(),
        phone: bizForm.phone.trim(),
        email: bizForm.email.trim(),
        website: bizForm.website.trim() || undefined,
        openingTime: bizForm.openingTime,
        closingTime: bizForm.closingTime,
        lat: 12.9716,
        lng: 77.5946,
      });
      setSelectedBizId(created.id);
      setCreatingNewBiz(false);
    } else {
      await updateBusiness(activeBiz.id, {
        name: bizForm.name.trim(),
        tagline: bizForm.tagline.trim(),
        description: bizForm.description.trim(),
        categoryId: cat.id,
        categoryName: cat.name,
        address: bizForm.address.trim(),
        locality: bizForm.locality.trim(),
        city: bizForm.city.trim(),
        phone: bizForm.phone.trim(),
        email: bizForm.email.trim(),
        website: bizForm.website.trim() || undefined,
        openingTime: bizForm.openingTime,
        closingTime: bizForm.closingTime,
      });
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBiz) return;
    const price = Number(prodForm.priceInr);
    if (!prodForm.name.trim() || Number.isNaN(price) || price < 0) {
      notify('error', 'Enter a valid product name and ₹ price.');
      return;
    }
    await addProduct({
      businessId: activeBiz.id,
      name: prodForm.name.trim(),
      description: prodForm.description.trim(),
      priceInr: price,
      inStock: true,
    });
    setProdForm({ name: '', description: '', priceInr: '' });
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBiz) return;
    const price = Number(srvForm.priceInr);
    if (!srvForm.name.trim() || Number.isNaN(price) || price < 0) {
      notify('error', 'Enter a valid service name and ₹ fee.');
      return;
    }
    await addService({
      businessId: activeBiz.id,
      name: srvForm.name.trim(),
      description: srvForm.description.trim(),
      priceInr: price,
      durationLabel: srvForm.durationLabel.trim(),
      available: true,
    });
    setSrvForm({ name: '', description: '', priceInr: '', durationLabel: '45 mins' });
  };

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBiz) return;
    const pct = Number(offerForm.discountPercent);
    if (!offerForm.title.trim() || Number.isNaN(pct) || pct < 1 || pct > 95) {
      notify('error', 'Enter an offer title and discount between 1% and 95%.');
      return;
    }
    await addOffer({
      businessId: activeBiz.id,
      title: offerForm.title.trim(),
      description: offerForm.description.trim(),
      discountPercent: Math.round(pct),
      promoCode: offerForm.promoCode.trim().toUpperCase() || undefined,
      startDate: offerForm.startDate,
      endDate: offerForm.endDate,
    });
    setOfferForm((p) => ({ ...p, title: '', description: '', promoCode: '' }));
  };

  const handleAddAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBiz) return;
    if (adForm.headline.trim().length < 4) {
      notify('error', 'Enter an advertisement headline (at least 4 characters).');
      return;
    }
    await addAdvertisement({
      businessId: activeBiz.id,
      headline: adForm.headline.trim(),
      copy: adForm.copy.trim(),
      placement: adForm.placement,
      status: 'active',
    });
    setAdForm({ headline: '', copy: '', placement: 'homepage_spotlight' });
  };

  const sidebarItems: Array<{ id: OwnerDashboardTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'My Business Profile', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'catalog', label: 'Products & Services', icon: <Package className="w-4 h-4" /> },
    { id: 'offers', label: 'Offers & Discounts', icon: <Tag className="w-4 h-4" /> },
    { id: 'ads', label: 'Advertisements', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'reviews', label: 'Customer Reviews', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'analytics', label: 'Market Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="px-3 py-2 mb-2 border-b border-slate-100">
              <p className="text-xs font-medium text-slate-500">Business Owner Studio</p>
              <p className="font-display text-sm font-bold text-[#14213D] truncate mt-0.5">
                {currentUser.displayName}
              </p>
            </div>

            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-[#14213D] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#14213D]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}

            <div className="pt-2 mt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {ownerBusinesses.length > 0 && (
            <div className="mt-4 bg-white border border-slate-200 rounded-xl p-4">
              <label htmlFor="owner-biz-select" className="block text-xs font-medium text-slate-500 mb-1.5">
                Active Storefront ({ownerBusinesses.length})
              </label>
              <select
                id="owner-biz-select"
                value={activeBiz?.id || ''}
                onChange={(e) => {
                  const found = ownerBusinesses.find((b) => b.id === e.target.value);
                  setSelectedBizId(e.target.value);
                  setCreatingNewBiz(false);
                  loadBizIntoForm(found);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-[#14213D]"
              >
                {ownerBusinesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.status})
                  </option>
                ))}
              </select>
            </div>
          )}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          {tab === 'overview' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#14213D]">
                    Owner Performance Overview
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Aggregated across {ownerBusinesses.length} storefront(s) owned by your account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCreatingNewBiz(true);
                    loadBizIntoForm(undefined);
                    setTab('profile');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Business</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Total Profile Views', value: profileViewsCount },
                  { label: 'Total Business Searches', value: searchesCount },
                  { label: 'Total Product Views', value: productViewsCount },
                  { label: 'Total Customer Reviews', value: ownerReviews.length },
                  { label: 'Average Rating', value: avgRating },
                  { label: 'Ad Clicks / CTR', value: `${adMetrics.totalClicks} (${adMetrics.ctrPercent}%)` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
                    <p className="font-mono text-2xl font-bold text-[#14213D] mt-2 tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
                  Daily Profile &amp; Product Views
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line type="monotone" dataKey="profileViews" name="Profile Views" stroke="#14213D" strokeWidth={2} />
                      <Line type="monotone" dataKey="productViews" name="Product Views" stroke="#2563EB" strokeWidth={2} />
                      <Line type="monotone" dataKey="searches" name="Search Impressions" stroke="#FCA311" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <AiAssistantPanel
                mode="promote"
                title="AI Business Promotion Advisor"
                subtitle="Get custom discount ideas and promotion strategies based on your recorded metrics."
                defaultPrompt="Suggest 3 practical promotional campaigns to grow customer engagement for my businesses."
                context={{
                  ownerBusinesses: ownerBusinesses.map((b) => ({
                    name: b.name,
                    category: b.categoryName,
                    city: b.city,
                  })),
                  metrics: { profileViewsCount, searchesCount, productViewsCount, avgRating },
                }}
              />
            </>
          )}

          {tab === 'profile' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold text-[#14213D]">
                  {creatingNewBiz || !activeBiz ? 'Create New Business' : `Edit ${activeBiz.name}`}
                </h1>
                <div className="flex items-center gap-2">
                  {activeBiz && !creatingNewBiz && (
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Business Listing?',
                          message: `This will permanently delete ${activeBiz.name} along with its products, services, and offers.`,
                          onConfirm: async () => {
                            await deleteBusiness(activeBiz.id);
                            setCreatingNewBiz(true);
                          },
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Listing</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingNewBiz((v) => !v);
                      if (!creatingNewBiz) loadBizIntoForm(undefined);
                      else loadBizIntoForm(activeBiz);
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#14213D]"
                  >
                    {creatingNewBiz ? 'Edit Selected Business' : '+ New Business'}
                  </button>
                </div>
              </div>

              <form
                onSubmit={(e) => void handleSaveBusiness(e)}
                className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Business Name *</label>
                  <input
                    type="text"
                    required
                    value={bizForm.name}
                    onChange={(e) => setBizForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={bizForm.tagline}
                    onChange={(e) => setBizForm((p) => ({ ...p, tagline: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={bizForm.description}
                    onChange={(e) => setBizForm((p) => ({ ...p, description: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Category *</label>
                  <select
                    value={bizForm.categoryId}
                    onChange={(e) => setBizForm((p) => ({ ...p, categoryId: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={bizForm.city}
                    onChange={(e) => setBizForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Locality</label>
                  <input
                    type="text"
                    value={bizForm.locality}
                    onChange={(e) => setBizForm((p) => ({ ...p, locality: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Phone (+91) *</label>
                  <input
                    type="tel"
                    required
                    value={bizForm.phone}
                    onChange={(e) => setBizForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={bizForm.address}
                    onChange={(e) => setBizForm((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Business Email *</label>
                  <input
                    type="email"
                    required
                    value={bizForm.email}
                    onChange={(e) => setBizForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Website</label>
                  <input
                    type="url"
                    value={bizForm.website}
                    onChange={(e) => setBizForm((p) => ({ ...p, website: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Opening Time</label>
                  <input
                    type="time"
                    value={bizForm.openingTime}
                    onChange={(e) => setBizForm((p) => ({ ...p, openingTime: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Closing Time</label>
                  <input
                    type="time"
                    value={bizForm.closingTime}
                    onChange={(e) => setBizForm((p) => ({ ...p, closingTime: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold hover:bg-[#2563EB] transition-colors"
                  >
                    {creatingNewBiz || !activeBiz ? 'Submit Business Listing' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>

              <AiAssistantPanel
                mode="categorize"
                title="AI Category & Tagline Helper"
                subtitle="Let the assistant suggest the ideal category and tagline from your business description."
                defaultPrompt={bizForm.description || 'Suggest the best category for a local neighborhood organic grocery and cold-pressed oil store.'}
                context={{
                  availableCategories: categories.map((c) => c.name),
                  businessName: bizForm.name,
                  description: bizForm.description,
                }}
              />
            </div>
          )}

          {tab === 'catalog' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-[#14213D]">
                Products &amp; Services {activeBiz ? `— ${activeBiz.name}` : ''}
              </h1>
              {!activeBiz ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <p className="text-sm text-slate-600">Create a business profile first to add products and services.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Products */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="font-display text-base font-semibold text-[#14213D]">Add Product (₹)</h2>
                    <form onSubmit={(e) => void handleAddProduct(e)} className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Product Name"
                        value={prodForm.name}
                        onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      />
                      <input
                        type="number"
                        required
                        min={0}
                        placeholder="Price in ₹"
                        value={prodForm.priceInr}
                        onChange={(e) => setProdForm((p) => ({ ...p, priceInr: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Short description"
                        value={prodForm.description}
                        onChange={(e) => setProdForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold hover:bg-[#2563EB]"
                      >
                        Add Product
                      </button>
                    </form>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {products
                        .filter((p) => p.businessId === activeBiz.id)
                        .map((p) => (
                          <div key={p.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 text-xs">
                            <div className="min-w-0">
                              <p className="font-semibold text-[#14213D] truncate">{p.name}</p>
                              <p className="font-mono text-slate-500 tabular-nums">{formatInr(p.priceInr)}</p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Delete ${p.name}`}
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Product?',
                                  message: `Remove "${p.name}" from your storefront?`,
                                  onConfirm: () => deleteProduct(p.id),
                                })
                              }
                              className="text-slate-400 hover:text-red-600 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Services */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="font-display text-base font-semibold text-[#14213D]">Add Service (₹)</h2>
                    <form onSubmit={(e) => void handleAddService(e)} className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Service Name"
                        value={srvForm.name}
                        onChange={(e) => setSrvForm((p) => ({ ...p, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          required
                          min={0}
                          placeholder="Fee in ₹"
                          value={srvForm.priceInr}
                          onChange={(e) => setSrvForm((p) => ({ ...p, priceInr: e.target.value }))}
                          className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Duration (e.g. 60 mins)"
                          value={srvForm.durationLabel}
                          onChange={(e) => setSrvForm((p) => ({ ...p, durationLabel: e.target.value }))}
                          className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Service details"
                        value={srvForm.description}
                        onChange={(e) => setSrvForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold hover:bg-[#2563EB]"
                      >
                        Add Service
                      </button>
                    </form>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      {services
                        .filter((s) => s.businessId === activeBiz.id)
                        .map((s) => (
                          <div key={s.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 text-xs">
                            <div className="min-w-0">
                              <p className="font-semibold text-[#14213D] truncate">{s.name}</p>
                              <p className="font-mono text-slate-500 tabular-nums">
                                {formatInr(s.priceInr)} · {s.durationLabel || 'Standard'}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Delete ${s.name}`}
                              onClick={() =>
                                requestConfirm({
                                  title: 'Delete Service?',
                                  message: `Remove "${s.name}" from your service menu?`,
                                  onConfirm: () => deleteService(s.id),
                                })
                              }
                              className="text-slate-400 hover:text-red-600 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'offers' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-[#14213D]">Offers &amp; Discounts</h1>
              {activeBiz && (
                <form
                  onSubmit={(e) => void handleAddOffer(e)}
                  className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Offer Title (e.g. Weekend Coffee Combo)"
                    value={offerForm.title}
                    onChange={(e) => setOfferForm((p) => ({ ...p, title: e.target.value }))}
                    className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={1}
                    max={95}
                    placeholder="Discount %"
                    value={offerForm.discountPercent}
                    onChange={(e) => setOfferForm((p) => ({ ...p, discountPercent: e.target.value }))}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Promo Code (e.g. SAVE20)"
                    value={offerForm.promoCode}
                    onChange={(e) => setOfferForm((p) => ({ ...p, promoCode: e.target.value }))}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-mono uppercase"
                  />
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={offerForm.startDate}
                      onChange={(e) => setOfferForm((p) => ({ ...p, startDate: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">End Date</label>
                    <input
                      type="date"
                      value={offerForm.endDate}
                      onChange={(e) => setOfferForm((p) => ({ ...p, endDate: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Terms and offer details..."
                    value={offerForm.description}
                    onChange={(e) => setOfferForm((p) => ({ ...p, description: e.target.value }))}
                    className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
                    >
                      Publish Offer
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {offers
                  .filter((o) => ownerBizIds.has(o.businessId))
                  .map((o) => {
                    const active = isOfferActive(o);
                    return (
                      <div key={o.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className={active ? 'text-[#16A34A] font-semibold' : 'text-slate-500'}>
                              {active ? 'Active' : 'Expired'} · {o.discountPercent}% OFF
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-500">
                              {formatDateShort(o.startDate)} – {formatDateShort(o.endDate)}
                            </span>
                          </div>
                          <p className="font-display text-sm font-semibold text-[#14213D] mt-1">{o.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete Offer?',
                              message: `Remove "${o.title}"?`,
                              onConfirm: () => deleteOffer(o.id),
                            })
                          }
                          className="p-2 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {tab === 'ads' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-[#14213D]">Advertisements</h1>
              {activeBiz && (
                <form
                  onSubmit={(e) => void handleAddAd(e)}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Campaign Headline"
                    value={adForm.headline}
                    onChange={(e) => setAdForm((p) => ({ ...p, headline: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Promotional copy..."
                    value={adForm.copy}
                    onChange={(e) => setAdForm((p) => ({ ...p, copy: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <select
                      value={adForm.placement}
                      onChange={(e) =>
                        setAdForm((p) => ({ ...p, placement: e.target.value as AdPlacement }))
                      }
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                    >
                      <option value="homepage_spotlight">Homepage Spotlight</option>
                      <option value="discovery_banner">Discovery Banner</option>
                      <option value="category_featured">Category Featured</option>
                    </select>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold hover:bg-[#2563EB]"
                    >
                      Launch Campaign
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {ads
                  .filter((a) => ownerBizIds.has(a.businessId))
                  .map((a) => (
                    <div key={a.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500">
                          {a.placement.replace('_', ' ')} · Status: <strong className="text-[#14213D]">{a.status}</strong>
                        </p>
                        <p className="font-display text-sm font-semibold text-[#14213D] mt-0.5">{a.headline}</p>
                        <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                          {a.impressions} impressions · {a.clicks} clicks
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {a.status !== 'flagged' && (
                          <button
                            type="button"
                            onClick={() =>
                              void updateAdStatus(a.id, a.status === 'active' ? 'paused' : 'active')
                            }
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-[#14213D]"
                          >
                            {a.status === 'active' ? 'Pause' : 'Resume'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            requestConfirm({
                              title: 'Delete Advertisement?',
                              message: `Delete campaign "${a.headline}"?`,
                              onConfirm: () => deleteAdvertisement(a.id),
                            })
                          }
                          className="p-2 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-[#14213D]">Customer Reviews</h1>
              {ownerReviews.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                  No customer reviews received yet.
                </div>
              ) : (
                ownerReviews.map((rev) => {
                  const biz = ownerBusinesses.find((b) => b.id === rev.businessId);
                  return (
                    <div key={rev.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          <strong className="text-[#14213D]">{rev.userName}</strong> on{' '}
                          <strong>{biz?.name}</strong>
                        </span>
                        <span className="font-mono font-semibold text-[#FCA311]">
                          {rev.rating} / 5 ★
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{rev.comment}</p>
                      {rev.ownerResponse ? (
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                          <strong>Your reply:</strong> {rev.ownerResponse}
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={replyDrafts[rev.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((p) => ({ ...p, [rev.id]: e.target.value }))
                            }
                            placeholder="Write an official response..."
                            className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const txt = (replyDrafts[rev.id] || '').trim();
                              if (!txt) return;
                              void respondToReview(rev.id, txt);
                              setReplyDrafts((p) => ({ ...p, [rev.id]: '' }));
                            }}
                            className="px-4 py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold"
                          >
                            Send Reply
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'analytics' && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-[#14213D]">
                Storefront Analytics &amp; Reports
              </h1>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
                    Popular Products
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={popularProds}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                        <Tooltip />
                        <Bar dataKey="value" name="Views" fill="#2563EB" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
                    Review Rating Breakdown
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ratingDist}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="stars" tick={{ fontSize: 11, fill: '#64748B' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                        <Tooltip />
                        <Bar dataKey="count" name="Reviews" fill="#FCA311" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h1 className="font-display text-xl font-bold text-[#14213D]">Account Settings</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Account Name</p>
                  <p className="font-semibold text-[#14213D] mt-1">{currentUser.displayName}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-semibold text-[#14213D] mt-1">{currentUser.email}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Role</p>
                  <p className="font-semibold text-[#14213D] mt-1 capitalize">{currentUser.role}</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Status</p>
                  <p className="font-semibold text-[#16A34A] mt-1 capitalize">{currentUser.status}</p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
