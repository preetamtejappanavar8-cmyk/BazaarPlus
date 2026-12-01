import React, { useEffect, useMemo, useState } from 'react';
import { List, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { AiAssistantPanel } from '../components/AiAssistantPanel';
import { BusinessCard } from '../components/BusinessCard';
import { MultiBusinessMap } from '../components/BusinessMap';
import { usePortal } from '../context/PortalContext';
import { getBusinessRatingStats, getOpenStatus } from '../utils/formatters';

export function DiscoverPage({
  initialCategoryId,
  initialCity,
  initialQuery,
  quotaExceeded = false,
}: {
  initialCategoryId?: string;
  initialCity?: string;
  initialQuery?: string;
  quotaExceeded?: boolean;
}) {
  const { businesses, categories, reviews, offers, navigate, recordAnalyticsEvent } = usePortal();

  const [queryText, setQueryText] = useState(initialQuery || '');
  const [categoryId, setCategoryId] = useState(initialCategoryId || '');
  const [city, setCity] = useState(initialCity || '');
  const [minRating, setMinRating] = useState<number>(0);
  const [openOnly, setOpenOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    setQueryText(initialQuery || '');
    setCategoryId(initialCategoryId || '');
    setCity(initialCity || '');
  }, [initialQuery, initialCategoryId, initialCity]);

  const approvedBusinesses = useMemo(
    () => businesses.filter((b) => b.status === 'approved'),
    [businesses]
  );

  const cities = useMemo(
    () => Array.from(new Set(approvedBusinesses.map((b) => b.city))).sort(),
    [approvedBusinesses]
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return approvedBusinesses.filter((biz) => {
      if (categoryId && biz.categoryId !== categoryId) return false;
      if (city && biz.city !== city) return false;
      if (featuredOnly && !biz.isFeatured) return false;
      if (openOnly && !getOpenStatus(biz).isOpen) return false;
      if (minRating > 0) {
        const { averageRating } = getBusinessRatingStats(biz.id, reviews);
        if (averageRating < minRating) return false;
      }
      if (q) {
        const hay = `${biz.name} ${biz.tagline || ''} ${biz.description} ${biz.categoryName} ${biz.locality || ''} ${biz.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [approvedBusinesses, categoryId, city, featuredOnly, openOnly, minRating, queryText, reviews]);

  // Record a search impression on explicit search query change
  useEffect(() => {
    if (!queryText.trim() || filtered.length === 0) return;
    const timer = setTimeout(() => {
      recordAnalyticsEvent('search_impression', filtered[0]);
    }, 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryText]);

  const resetFilters = () => {
    setQueryText('');
    setCategoryId('');
    setCity('');
    setMinRating(0);
    setOpenOnly(false);
    setFeaturedOnly(false);
    setVisibleCount(9);
  };

  const aiCatalogContext = useMemo(
    () => ({
      totalMatches: filtered.length,
      businesses: approvedBusinesses.map((b) => ({
        name: b.name,
        category: b.categoryName,
        city: b.city,
        locality: b.locality,
        tagline: b.tagline,
        rating: getBusinessRatingStats(b.id, reviews).averageRating,
      })),
      activeOffers: offers.slice(0, 8).map((o) => ({
        title: o.title,
        discountPercent: o.discountPercent,
        businessName: businesses.find((b) => b.id === o.businessId)?.name,
      })),
    }),
    [approvedBusinesses, businesses, filtered.length, offers, reviews]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14213D]">
            Explore Local Businesses
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Search verified shops, services, and neighbourhood favorites across India.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'grid'
                ? 'bg-white text-[#14213D] shadow-xs'
                : 'text-slate-600 hover:text-[#14213D]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Directory Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'map'
                ? 'bg-white text-[#14213D] shadow-xs'
                : 'text-slate-600 hover:text-[#14213D]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search by business name, locality, or service..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <select
            aria-label="Category filter"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="City filter"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">All Locations</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Minimum rating filter"
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-[#1E293B] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value={0}>Any Rating</option>
            <option value={4}>4.0+ Stars</option>
            <option value={4.5}>4.5+ Stars</option>
          </select>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={openOnly}
                onChange={(e) => setOpenOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>Open Now</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>Featured Only</span>
            </label>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-500 tabular-nums">
              Showing <strong className="text-[#14213D]">{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'business' : 'businesses'}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[#2563EB] hover:text-[#1D4ED8] font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional Map View */}
      {viewMode === 'map' && (
        <MultiBusinessMap
          businesses={filtered}
          onSelectBusiness={(id) => navigate({ name: 'business', businessId: id })}
          quotaExceeded={quotaExceeded}
        />
      )}

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <SlidersHorizontal className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display text-lg font-semibold text-[#14213D]">
            No matching businesses found
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Try clearing your search query or switching to a broader category or city filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-4 py-2 rounded-lg bg-[#14213D] text-white text-sm font-medium hover:bg-[#2563EB] transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.slice(0, visibleCount).map((biz) => (
              <BusinessCard key={biz.id} business={biz} />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 6)}
                className="px-6 py-2.5 rounded-lg border border-slate-200 bg-white text-[#14213D] text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Load More Businesses ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {/* AI Discovery Recommendation Assistant */}
      <div className="mt-12">
        <AiAssistantPanel
          mode="recommend"
          title="AI Local Discovery Assistant"
          subtitle="Ask for tailored recommendations based on your city, budget, or needs."
          placeholder="e.g. Recommend a coffee spot or laptop repair studio in Bengaluru with an active discount"
          quickPrompts={[
            'Best places in Bengaluru with active offers',
            'Recommend handloom or local craft stores',
            'Top wellness or healthcare clinics available',
          ]}
          context={aiCatalogContext}
        />
      </div>
    </div>
  );
}
