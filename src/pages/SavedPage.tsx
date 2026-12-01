import React, { useMemo } from 'react';
import { Bookmark, Clock, Compass, Star, Trash2 } from 'lucide-react';
import { BusinessCard } from '../components/BusinessCard';
import { usePortal } from '../context/PortalContext';
import { formatDateShort } from '../utils/formatters';

export function SavedPage() {
  const {
    currentUser,
    favourites,
    businesses,
    recentlyViewedIds,
    reviews,
    navigate,
    deleteReview,
    requestConfirm,
  } = usePortal();

  const savedBusinesses = useMemo(() => {
    if (!currentUser) return [];
    const savedIds = new Set(
      favourites.filter((f) => f.userId === currentUser.uid).map((f) => f.businessId)
    );
    return businesses.filter((b) => savedIds.has(b.id));
  }, [businesses, currentUser, favourites]);

  const recentBusinesses = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => businesses.find((b) => b.id === id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b)),
    [businesses, recentlyViewedIds]
  );

  const myReviews = useMemo(() => {
    if (!currentUser) return [];
    return reviews
      .filter((r) => r.userId === currentUser.uid)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [currentUser, reviews]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Bookmark className="w-10 h-10 text-[#2563EB] mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold text-[#14213D]">
          Sign In to View Saved Businesses
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Bookmark your favourite local shops, track recently viewed storefronts, and manage your customer reviews.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ name: 'auth', mode: 'login' })}
            className="px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold"
          >
            Sign In / Demo Mode
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'discover' })}
            className="px-5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium"
          >
            Browse Directory
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14213D]">
            Saved Shops &amp; Activity
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as <strong className="text-[#14213D]">{currentUser.displayName}</strong> ·{' '}
            {savedBusinesses.length} saved{' '}
            {savedBusinesses.length === 1 ? 'business' : 'businesses'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ name: 'discover' })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] self-start"
        >
          <Compass className="w-4 h-4" />
          <span>Explore More Businesses</span>
        </button>
      </div>

      {/* Saved Businesses */}
      <section>
        <h2 className="font-display text-xl font-bold text-[#14213D] mb-4 flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-[#FCA311]" />
          <span>Bookmarked Businesses ({savedBusinesses.length})</span>
        </h2>

        {savedBusinesses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm text-slate-600">
              You have not bookmarked any local businesses yet. Click the bookmark button on any storefront card to save it here.
            </p>
            <button
              type="button"
              onClick={() => navigate({ name: 'discover' })}
              className="mt-4 px-4 py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold"
            >
              Browse Local Directory
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedBusinesses.map((biz) => (
              <BusinessCard key={biz.id} business={biz} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {recentBusinesses.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold text-[#14213D] mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#2563EB]" />
            <span>Recently Viewed</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentBusinesses.slice(0, 3).map((biz) => (
              <BusinessCard key={biz.id} business={biz} />
            ))}
          </div>
        </section>
      )}

      {/* My Reviews */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-lg font-bold text-[#14213D] mb-4">
          My Customer Reviews ({myReviews.length})
        </h2>
        {myReviews.length === 0 ? (
          <p className="text-sm text-slate-500">
            You have not submitted any customer reviews yet.
          </p>
        ) : (
          <div className="space-y-3">
            {myReviews.map((rev) => {
              const biz = businesses.find((b) => b.id === rev.businessId);
              return (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        biz && navigate({ name: 'business', businessId: biz.id })
                      }
                      className="font-display text-sm font-bold text-[#14213D] hover:text-[#2563EB]"
                    >
                      {biz?.name || 'Local Business'}
                    </button>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating
                                ? 'fill-[#FCA311] text-[#FCA311]'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-slate-400">
                        {formatDateShort(rev.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-2">{rev.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      requestConfirm({
                        title: 'Delete Your Review',
                        message: `Remove your review for ${biz?.name || 'this business'}?`,
                        onConfirm: () => deleteReview(rev.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
