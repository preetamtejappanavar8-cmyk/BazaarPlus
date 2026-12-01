import React, { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, CheckCircle2, MapPin, Search, ShieldCheck, Store, Tag } from 'lucide-react';
import { BusinessCard } from '../components/BusinessCard';
import { CategoryIcon } from '../components/BusinessMedia';
import { usePortal } from '../context/PortalContext';
import { HERO_BANNER_IMAGE, OFFER_BANNER_IMAGE } from '../data/demoSeed';
import { getTopRatedBusinesses } from '../utils/analyticsEngine';
import { formatDateShort, isOfferActive } from '../utils/formatters';

export function HomePage() {
  const {
    navigate,
    categories,
    businesses,
    offers,
    ads,
    reviews,
    recentlyViewedIds,
    recordAnalyticsEvent,
  } = usePortal();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const approvedBusinesses = useMemo(
    () => businesses.filter((b) => b.status === 'approved'),
    [businesses]
  );

  const cities = useMemo(
    () => Array.from(new Set(approvedBusinesses.map((b) => b.city))).sort(),
    [approvedBusinesses]
  );

  const featuredBusinesses = useMemo(() => {
    const featured = approvedBusinesses.filter((b) => b.isFeatured);
    return (featured.length >= 3 ? featured : approvedBusinesses).slice(0, 6);
  }, [approvedBusinesses]);

  const trendingBusinesses = useMemo(
    () => getTopRatedBusinesses(approvedBusinesses, reviews, 3),
    [approvedBusinesses, reviews]
  );

  const activeOffers = useMemo(
    () => offers.filter((o) => isOfferActive(o)).slice(0, 3),
    [offers]
  );

  const spotlightAds = useMemo(
    () => ads.filter((a) => a.status === 'active').slice(0, 2),
    [ads]
  );

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => approvedBusinesses.find((b) => b.id === id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b))
        .slice(0, 3),
    [approvedBusinesses, recentlyViewedIds]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      name: 'discover',
      query: searchQuery.trim() || undefined,
      categoryId: selectedCategory || undefined,
      city: selectedCity || undefined,
    });
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#2563EB] mb-3">
                  Local Commerce &amp; Market Intelligence
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#14213D] leading-[1.12] tracking-tight text-balance max-w-2xl">
                  Discover Local Businesses. Support Your Community.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 mt-4 max-w-xl leading-relaxed">
                  Explore nearby shops, services, products and exclusive offers in one place.
                </p>

                {/* Unified Search Form */}
                <form
                  onSubmit={handleHeroSearch}
                  className="mt-8 p-2.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
                >
                  <div className="sm:col-span-5 relative flex items-center">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Business, product, or service..."
                      aria-label="Search business name"
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <select
                      aria-label="Filter by category"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <select
                      aria-label="Filter by city"
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="">All Cities</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full h-full px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      Search
                    </button>
                  </div>
                </form>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'discover' })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors"
                  >
                    <span>Explore Businesses</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'auth', mode: 'register' })}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-[#14213D] text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <span>List Your Business</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-200 min-h-[260px]">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Local Indian neighborhood storefronts and cafe"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14213D]/80 via-[#14213D]/20 to-transparent flex items-end p-6">
                <div className="text-white">
                  <p className="text-xs font-medium text-[#FCA311]">Community Marketplace</p>
                  <p className="font-display text-lg font-semibold mt-0.5">
                    Connecting local shopkeepers and shoppers across {cities.length} cities
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Live KPI Strip below hero split */}
          <div className="mt-10 pt-8 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono text-2xl font-bold text-[#14213D] tabular-nums">
                {approvedBusinesses.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Approved Local Businesses</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-[#14213D] tabular-nums">
                {categories.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Neighborhood Categories</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-[#14213D] tabular-nums">
                {offers.filter((o) => isOfferActive(o)).length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Active Promotional Offers</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-[#14213D] tabular-nums">
                {reviews.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Verified Customer Reviews</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D]">
              Popular Business Categories
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Browse trusted shops, clinics, coaching studios, and artisans near you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'discover' })}
            className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>View all categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.slice(0, 6).map((cat) => {
            const count = approvedBusinesses.filter((b) => b.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ name: 'discover', categoryId: cat.id })}
                className="group text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#2563EB] hover:-translate-y-0.5 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#14213D] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center transition-colors">
                  <CategoryIcon iconName={cat.iconName} className="w-5 h-5" />
                </div>
                <p className="font-display text-sm font-semibold text-[#14213D] mt-3 line-clamp-1">
                  {cat.name}
                </p>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  {count} {count === 1 ? 'listing' : 'listings'}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Local Businesses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D]">
              Featured Local Businesses
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Verified neighborhood favorites rated highly by local customers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'discover' })}
            className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Explore directory</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredBusinesses.map((biz) => (
            <BusinessCard key={biz.id} business={biz} />
          ))}
        </div>
      </section>

      {/* Sponsored Spotlights & Active Offers */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#FCA311] mb-2">
                Exclusive Neighborhood Deals
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D]">
                Latest Offers &amp; Promotions
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Redeem verified promo codes directly at local shops and service studios.
              </p>

              <div className="mt-6 rounded-xl overflow-hidden border border-slate-200">
                <img
                  src={OFFER_BANNER_IMAGE}
                  alt="Artisanal Indian local business promotional campaign"
                  referrerPolicy="no-referrer"
                  className="w-full h-48 object-cover"
                />
              </div>

              <button
                type="button"
                onClick={() => navigate({ name: 'offers' })}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-medium hover:bg-[#2563EB] transition-colors"
              >
                <span>Browse All Offers</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {activeOffers.map((offer) => {
                const biz = businesses.find((b) => b.id === offer.businessId);
                return (
                  <div
                    key={offer.id}
                    className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#16A34A]">
                          {offer.discountPercent}% OFF
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{biz?.name || 'Local Store'}</span>
                        <span aria-hidden="true">·</span>
                        <span>Valid until {formatDateShort(offer.endDate)}</span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-[#14213D] mt-1">
                        {offer.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {offer.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {offer.promoCode && (
                        <span className="font-mono text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[#14213D]">
                          {offer.promoCode}
                        </span>
                      )}
                      {biz && (
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'business', businessId: biz.id })}
                          className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-medium hover:bg-[#1D4ED8] whitespace-nowrap"
                        >
                          Visit Store
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Spotlight Ads */}
              {spotlightAds.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {spotlightAds.map((ad) => {
                    const biz = businesses.find((b) => b.id === ad.businessId);
                    if (!biz) return null;
                    return (
                      <div
                        key={ad.id}
                        className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-3"
                      >
                        <div>
                          <p className="text-[11px] font-medium text-slate-400">
                            Sponsored Promotion · {biz.city}
                          </p>
                          <h4 className="font-display text-sm font-semibold text-[#14213D] mt-1">
                            {ad.headline}
                          </h4>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2">{ad.copy}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            recordAnalyticsEvent('ad_click', biz, ad.id);
                            navigate({ name: 'business', businessId: biz.id });
                          }}
                          className="text-left text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Explore {biz.name} →
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trending & Recently Viewed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D]">
              Top-Rated &amp; Trending Businesses
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Highest customer satisfaction scores across active categories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'analytics' })}
            className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Open Market Analytics</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {trendingBusinesses.map((biz) => (
            <BusinessCard key={biz.id} business={biz} />
          ))}
        </div>

        {recentlyViewed.length > 0 && (
          <div className="mt-10 pt-8 border-t border-slate-200">
            <h3 className="font-display text-base font-semibold text-[#14213D] mb-4">
              Recently Viewed
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recentlyViewed.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => navigate({ name: 'business', businessId: b.id })}
                  className="text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-[#2563EB] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-[#14213D] truncate">
                      {b.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {b.categoryName} · {b.city}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* How It Works + Business Benefits */}
      <section className="bg-white border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14213D]">How BazaarPulse Works</h2>
            <p className="text-sm text-slate-600 mt-2">
              A single marketplace built for neighborhood discovery and transparent local analytics.
            </p>
            <div className="mt-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#14213D] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#14213D]">
                    01. Search by Neighborhood &amp; Category
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Filter verified shops by city, rating, opening status, and live map pins.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#14213D] flex items-center justify-center shrink-0">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#14213D]">
                    02. Compare Products, Services &amp; Offers
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Inspect transparent Indian Rupee (₹) pricing, service durations, and active promo codes.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#14213D] flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#14213D]">
                    03. Track Real Engagement Analytics
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Every profile view, product click, and search impression feeds live owner and market charts.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-[#14213D]">
              Benefits for Business Owners
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Promote your storefront, publish seasonal offers, and measure customer intent.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <Store className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-display text-sm font-semibold text-[#14213D] mt-3">
                  Verified Digital Storefront
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Showcase products, services, hours, and exact map coordinates.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
                <h3 className="font-display text-sm font-semibold text-[#14213D] mt-3">
                  Direct Review Engagement
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Respond publicly to customer feedback and build neighborhood trust.
                </p>
              </div>
            </div>
            <div className="mt-6 p-5 rounded-xl bg-[#14213D] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-display text-base font-semibold">Ready to promote your shop?</p>
                <p className="text-xs text-slate-300 mt-1">
                  Create your owner account or explore the interactive Demo Owner Studio.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ name: 'auth', mode: 'register' })}
                className="px-4 py-2.5 rounded-lg bg-[#FCA311] text-[#14213D] text-xs font-bold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>

        {/* Customer Testimonials */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 pt-12 border-t border-slate-100">
          <h2 className="font-display text-xl font-bold text-[#14213D] mb-6">
            Community Stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  'After listing our Indiranagar coffee roastery and morning combo offer, profile views doubled within 14 days and walk-in tiffin orders rose steadily.',
                author: 'Arjun Kulkarni',
                role: 'Founder, Malgudi Roast & Filter House · Bengaluru',
              },
              {
                quote:
                  'Comparing laptop repair pricing in ₹ and verified student reviews saved me three trips across Koramangala.',
                author: 'Karthik Subramanian',
                role: 'B.E. Computer Science Student · Bengaluru',
              },
              {
                quote:
                  'The Market Analytics dashboard helped us shift our handloom promotion to Erandwane weekend shoppers.',
                author: 'Meera Iyer',
                role: 'Curator, Deccan Loom Collective · Pune',
              },
            ].map((item) => (
              <blockquote
                key={item.author}
                className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-[#1E293B] leading-relaxed">“{item.quote}”</p>
                <footer className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <div>
                    <p className="font-semibold text-[#14213D]">{item.author}</p>
                    <p>{item.role}</p>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
