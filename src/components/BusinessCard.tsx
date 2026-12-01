import React from 'react';
import { Bookmark, CheckCircle2, MapPin, Star } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { Business } from '../types/portal';
import { getBusinessRatingStats, getOpenStatus } from '../utils/formatters';
import { BusinessVisual } from './BusinessMedia';

export function BusinessCard({ business }: { business: Business }) {
  const { navigate, reviews, favourites, toggleFavourite, currentUser } = usePortal();
  const { averageRating, reviewCount } = getBusinessRatingStats(business.id, reviews);
  const openStatus = getOpenStatus(business);
  const isSaved = Boolean(
    currentUser &&
      favourites.some((f) => f.userId === currentUser.uid && f.businessId === business.id)
  );

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div
        onClick={() => navigate({ name: 'business', businessId: business.id })}
        className="cursor-pointer"
      >
        <BusinessVisual business={business} className="h-48 w-full" />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed clean metadata separated by middot */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-2">
            <span className="font-medium text-[#2563EB]">{business.categoryName}</span>
            <span aria-hidden="true">·</span>
            <span className={openStatus.isOpen ? 'text-[#16A34A] font-medium' : 'text-slate-500'}>
              {openStatus.isOpen ? 'Open Now' : 'Closed'}
            </span>
            {business.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Demo Listing</span>
              </>
            )}
          </div>

          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => navigate({ name: 'business', businessId: business.id })}
              className="font-display text-lg font-semibold text-[#14213D] leading-snug cursor-pointer group-hover:text-[#2563EB] transition-colors"
            >
              {business.name}
            </h3>
            {business.isVerified && (
              <span title="Verified Local Business" className="text-[#16A34A] shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            )}
          </div>

          <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
            {business.tagline || business.description}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-3">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {business.locality ? `${business.locality}, ` : ''}
              {business.city}
            </span>
          </div>
        </div>

        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs tabular-nums">
            <Star className="w-4 h-4 fill-[#FCA311] text-[#FCA311]" />
            <span className="font-semibold text-[#14213D]">
              {reviewCount > 0 ? averageRating.toFixed(1) : 'New'}
            </span>
            <span className="text-slate-400">
              ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label={isSaved ? 'Remove bookmark' : 'Save business'}
              onClick={() => void toggleFavourite(business.id)}
              className={`p-2 rounded-lg border transition-colors ${
                isSaved
                  ? 'border-[#FCA311] bg-amber-50 text-[#14213D]'
                  : 'border-slate-200 text-slate-500 hover:text-[#14213D] hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#FCA311] text-[#FCA311]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'business', businessId: business.id })}
              className="px-3.5 py-2 rounded-lg bg-[#14213D] text-white text-xs font-medium hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
