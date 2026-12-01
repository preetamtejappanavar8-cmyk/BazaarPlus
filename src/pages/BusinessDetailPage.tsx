import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Star,
  Tag,
} from 'lucide-react';
import { AiAssistantPanel } from '../components/AiAssistantPanel';
import { BusinessLocationMap } from '../components/BusinessMap';
import { BusinessMonogram } from '../components/BusinessMedia';
import { usePortal } from '../context/PortalContext';
import {
  formatDateShort,
  formatInr,
  getBusinessRatingStats,
  getOpenStatus,
  isOfferActive,
  isValidIndianPhone,
} from '../utils/formatters';

export function BusinessDetailPage({
  businessId,
  quotaExceeded,
}: {
  businessId: string;
  quotaExceeded: boolean;
}) {
  const {
    businesses,
    products,
    services,
    offers,
    ads,
    reviews,
    favourites,
    currentUser,
    navigate,
    toggleFavourite,
    recordAnalyticsEvent,
    addRecentlyViewed,
    submitReview,
    respondToReview,
    submitContactInquiry,
    notify,
  } = usePortal();

  const business = businesses.find((b) => b.id === businessId);

  const [catalogTab, setCatalogTab] = useState<'products' | 'services'>('products');
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: currentUser?.displayName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    message: '',
  });

  useEffect(() => {
    if (!business) return;
    recordAnalyticsEvent('profile_view', business);
    addRecentlyViewed(business.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  const bizProducts = useMemo(
    () => products.filter((p) => p.businessId === businessId),
    [products, businessId]
  );
  const bizServices = useMemo(
    () => services.filter((s) => s.businessId === businessId),
    [services, businessId]
  );
  const bizOffers = useMemo(
    () => offers.filter((o) => o.businessId === businessId && isOfferActive(o)),
    [offers, businessId]
  );
  const bizAds = useMemo(
    () => ads.filter((a) => a.businessId === businessId && a.status === 'active'),
    [ads, businessId]
  );
  const bizReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.businessId === businessId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [reviews, businessId]
  );

  if (!business) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#14213D]">Business not found</h1>
        <p className="text-sm text-slate-600 mt-2">
          The requested listing may have been removed or is not publicly visible.
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'discover' })}
          className="mt-6 px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-medium"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const { averageRating, reviewCount } = getBusinessRatingStats(business.id, reviews);
  const openStatus = getOpenStatus(business);
  const isSaved = Boolean(
    currentUser &&
      favourites.some((f) => f.userId === currentUser.uid && f.businessId === business.id)
  );
  const isOwner = Boolean(currentUser && currentUser.uid === business.ownerId);
  const hasReviewed = Boolean(
    currentUser && bizReviews.some((r) => r.userId === currentUser.uid)
  );

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (commentInput.trim().length < 5) {
      notify('error', 'Please enter at least 5 characters in your review.');
      return;
    }
    await submitReview(business.id, ratingInput, commentInput);
    setCommentInput('');
    setRatingInput(5);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      notify('error', 'Please fill in your name, email, and inquiry message.');
      return;
    }
    if (contactForm.phone && !isValidIndianPhone(contactForm.phone)) {
      notify('error', 'Please enter a valid 10-digit Indian phone number (+91).');
      return;
    }
    submitContactInquiry({
      businessId: business.id,
      businessName: business.name,
      senderName: contactForm.name.trim(),
      senderEmail: contactForm.email.trim(),
      senderPhone: contactForm.phone.trim(),
      message: contactForm.message.trim(),
    });
    recordAnalyticsEvent('contact_click', business);
    setContactOpen(false);
    setContactForm((prev) => ({ ...prev, message: '' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => navigate({ name: 'discover' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#14213D] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Businesses</span>
      </button>

      {/* Storefront Header Card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-8">
        {business.coverUrl ? (
          <div className="h-56 sm:h-72 w-full bg-slate-100 relative">
            <img
              src={business.coverUrl}
              alt={business.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="h-36 w-full bg-gradient-to-r from-[#14213D] to-[#2563EB]" />
        )}

        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <BusinessMonogram name={business.name} categoryId={business.categoryId} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#2563EB]">{business.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{business.city}</span>
                <span aria-hidden="true">·</span>
                <span className={openStatus.isOpen ? 'text-[#16A34A] font-medium' : 'text-slate-600'}>
                  {openStatus.label}
                </span>
                {business.isVerified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#16A34A] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D] mt-1">
                {business.name}
              </h1>
              {business.tagline && (
                <p className="text-sm text-slate-600 mt-1">{business.tagline}</p>
              )}

              <div className="flex items-center gap-2 mt-3 text-sm tabular-nums">
                <Star className="w-4 h-4 fill-[#FCA311] text-[#FCA311]" />
                <span className="font-bold text-[#14213D]">
                  {reviewCount > 0 ? averageRating.toFixed(1) : 'New'}
                </span>
                <span className="text-slate-500 text-xs">
                  ({reviewCount} {reviewCount === 1 ? 'customer review' : 'customer reviews'})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void toggleFavourite(business.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                isSaved
                  ? 'border-[#FCA311] bg-amber-50 text-[#14213D]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#FCA311] text-[#FCA311]' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save Business'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setContactOpen(true);
                recordAnalyticsEvent('contact_click', business);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Contact Business</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Overview */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#14213D] mb-3">
              About {business.name}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{business.description}</p>
          </section>

          {/* Products & Services */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-lg font-semibold text-[#14213D]">
                Products &amp; Services
              </h2>
              <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setCatalogTab('products')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    catalogTab === 'products'
                      ? 'bg-white text-[#14213D] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Products ({bizProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogTab('services')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    catalogTab === 'services'
                      ? 'bg-white text-[#14213D] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Services ({bizServices.length})
                </button>
              </div>
            </div>

            {catalogTab === 'products' ? (
              bizProducts.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No products listed by this business yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {bizProducts.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => recordAnalyticsEvent('product_view', business, prod.id)}
                      className="p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] transition-colors cursor-pointer flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-[#14213D]">
                            {prod.name}
                          </h3>
                          <span className="font-mono text-sm font-bold text-[#14213D] tabular-nums shrink-0">
                            {formatInr(prod.priceInr)}
                          </span>
                        </div>
                        {prod.description && (
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                            {prod.description}
                          </p>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-slate-500">
                        {prod.inStock ? 'In Stock · Click to record interest' : 'Currently Out of Stock'}
                      </p>
                    </div>
                  ))}
                </div>
              )
            ) : bizServices.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No services listed by this business yet.
              </p>
            ) : (
              <div className="space-y-3">
                {bizServices.map((srv) => (
                  <div
                    key={srv.id}
                    onClick={() => recordAnalyticsEvent('product_view', business, srv.id)}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#14213D]">
                        {srv.name}
                      </h3>
                      {srv.description && (
                        <p className="text-xs text-slate-600 mt-1">{srv.description}</p>
                      )}
                      {srv.durationLabel && (
                        <p className="text-xs text-slate-500 mt-1">Duration: {srv.durationLabel}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-bold text-[#14213D] tabular-nums">
                        {formatInr(srv.priceInr)}
                      </p>
                      <p className="text-[11px] text-[#16A34A] font-medium">
                        {srv.available ? 'Available' : 'Paused'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Active Offers & Advertisements */}
          {(bizOffers.length > 0 || bizAds.length > 0) && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[#14213D]">
                Special Offers &amp; Promotions
              </h2>
              {bizOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-amber-900 font-semibold">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{offer.discountPercent}% Discount</span>
                      <span aria-hidden="true">·</span>
                      <span>Ends {formatDateShort(offer.endDate)}</span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#14213D] mt-1">
                      {offer.title}
                    </h3>
                    {offer.description && (
                      <p className="text-xs text-slate-700 mt-1">{offer.description}</p>
                    )}
                  </div>
                  {offer.promoCode && (
                    <span className="font-mono text-xs font-bold px-3.5 py-2 rounded-lg bg-white border border-amber-300 text-[#14213D] shrink-0">
                      Code: {offer.promoCode}
                    </span>
                  )}
                </div>
              ))}

              {bizAds.map((ad) => (
                <div
                  key={ad.id}
                  onClick={() => recordAnalyticsEvent('ad_click', business, ad.id)}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:border-[#2563EB] transition-colors"
                >
                  <p className="text-[11px] text-slate-500 font-medium">Featured Campaign</p>
                  <h4 className="font-display text-sm font-semibold text-[#14213D] mt-0.5">
                    {ad.headline}
                  </h4>
                  {ad.copy && <p className="text-xs text-slate-600 mt-1">{ad.copy}</p>}
                </div>
              ))}
            </section>
          )}

          {/* Customer Reviews & Ratings */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#14213D]">
                Customer Reviews ({reviewCount})
              </h2>
              <span className="font-mono text-sm font-bold text-[#14213D] tabular-nums">
                {reviewCount > 0 ? `${averageRating.toFixed(1)} / 5.0` : 'No ratings yet'}
              </span>
            </div>

            {/* Write a Review Form */}
            {!isOwner && (
              <form
                onSubmit={(e) => void handleReviewSubmit(e)}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <p className="text-sm font-semibold text-[#14213D]">
                    {hasReviewed ? 'You have already reviewed this business' : 'Leave a Review'}
                  </p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setRatingInput(star)}
                        className="p-1"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= ratingInput
                              ? 'fill-[#FCA311] text-[#FCA311]'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={3}
                  disabled={hasReviewed}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={
                    hasReviewed
                      ? 'Thank you for sharing your feedback!'
                      : 'Share your experience with products, pricing, and service...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:opacity-60"
                />
                {!hasReviewed && (
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold hover:bg-[#2563EB] transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Review</span>
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* Review List */}
            {bizReviews.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">
                Be the first customer to review {business.name}.
              </p>
            ) : (
              <div className="space-y-4">
                {bizReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#14213D]">{rev.userName}</p>
                        <p className="text-xs text-slate-400">{formatDateShort(rev.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-[#FCA311] text-[#FCA311]' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 mt-2.5 leading-relaxed">{rev.comment}</p>

                    {rev.ownerResponse && (
                      <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                        <p className="font-semibold text-[#14213D]">Response from Business Owner</p>
                        <p className="text-slate-600 mt-1">{rev.ownerResponse}</p>
                      </div>
                    )}

                    {isOwner && !rev.ownerResponse && (
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={replyDrafts[rev.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((p) => ({ ...p, [rev.id]: e.target.value }))
                          }
                          placeholder="Write an official owner reply..."
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const txt = (replyDrafts[rev.id] || '').trim();
                            if (!txt) return;
                            void respondToReview(rev.id, txt);
                            setReplyDrafts((p) => ({ ...p, [rev.id]: '' }));
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#14213D] text-white text-xs font-medium"
                        >
                          Reply
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* AI Review Summary */}
            {bizReviews.length > 0 && (
              <AiAssistantPanel
                mode="summarize_reviews"
                title="AI Feedback Summary"
                subtitle="Summarize customer sentiment and recurring highlights from public reviews."
                defaultPrompt="Summarize the key strengths and any improvement areas from these customer reviews."
                context={{
                  businessName: business.name,
                  averageRating,
                  reviews: bizReviews.map((r) => ({ rating: r.rating, comment: r.comment })),
                }}
              />
            )}
          </section>
        </div>

        {/* Right Sidebar: Contact Details & Interactive Map */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#14213D]">
              Contact &amp; Hours
            </h2>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>
                  {business.address}, {business.city}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span className="font-mono text-xs">{business.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span className="truncate">{business.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  {business.openingTime || '09:00'} – {business.closingTime || '21:00'} daily
                </span>
              </div>
              {business.website && (
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2563EB] hover:underline truncate"
                  >
                    {business.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
              Location Map
            </h2>
            <BusinessLocationMap business={business} quotaExceeded={quotaExceeded} />
          </div>
        </aside>
      </div>

      {/* Contact Business Modal */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-[#14213D]">
              Contact {business.name}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Send an inquiry regarding products, pricing, or service bookings.
            </p>
            <form onSubmit={handleContactSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={contactForm.name}
                onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Your Email Address"
                value={contactForm.email}
                onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <input
                type="tel"
                placeholder="Phone (+91 98XXX XXXXX)"
                value={contactForm.phone}
                onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="How can this business help you?"
                value={contactForm.message}
                onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8]"
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
