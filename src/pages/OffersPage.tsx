import React, { useMemo, useState } from 'react';
import { Calendar, Copy, Tag } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { OFFER_BANNER_IMAGE } from '../data/demoSeed';
import { formatDateShort, isOfferActive } from '../utils/formatters';

export function OffersPage() {
  const { offers, businesses, navigate, notify } = usePortal();
  const [tab, setTab] = useState<'active' | 'expired'>('active');

  const activeOffers = useMemo(() => offers.filter((o) => isOfferActive(o)), [offers]);
  const expiredOffers = useMemo(() => offers.filter((o) => !isOfferActive(o)), [offers]);

  const list = tab === 'active' ? activeOffers : expiredOffers;

  const copyCode = (code: string) => {
    void navigator.clipboard?.writeText(code);
    notify('success', `Promo code ${code} copied to clipboard.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-8 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#FCA311] mb-2">
            Promotional Marketplace
          </p>
          <h1 className="font-display text-3xl font-bold text-[#14213D]">
            Local Offers &amp; Exclusive Discounts
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-xl leading-relaxed">
            Discover seasonal deals published directly by neighborhood merchants. Active offers can be redeemed in-store or via inquiry.
          </p>

          <div className="mt-6 inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                tab === 'active'
                  ? 'bg-white text-[#14213D] shadow-xs'
                  : 'text-slate-600 hover:text-[#14213D]'
              }`}
            >
              Active Offers ({activeOffers.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('expired')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                tab === 'expired'
                  ? 'bg-white text-[#14213D] shadow-xs'
                  : 'text-slate-600 hover:text-[#14213D]'
              }`}
            >
              Expired Offers ({expiredOffers.length})
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[200px]">
          <img
            src={OFFER_BANNER_IMAGE}
            alt="Local Indian business offers showcase"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Tag className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="font-display text-lg font-semibold text-[#14213D]">
            No {tab} offers right now
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Business owners can publish new promotional offers from their dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((offer) => {
            const biz = businesses.find((b) => b.id === offer.businessId);
            const active = tab === 'active';
            return (
              <article
                key={offer.id}
                className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5 ${
                  !active ? 'opacity-75' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        active ? 'text-[#16A34A]' : 'text-slate-500'
                      }`}
                    >
                      {offer.discountPercent}% OFF
                    </span>
                    <span className="text-slate-500">{biz?.city || 'India'}</span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#14213D] mt-2">
                    {offer.title}
                  </h2>
                  <p className="text-xs font-medium text-[#2563EB] mt-0.5">
                    {biz?.name || 'Local Merchant'}
                  </p>
                  {offer.description && (
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {offer.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {formatDateShort(offer.startDate)} – {formatDateShort(offer.endDate)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {offer.promoCode ? (
                      <button
                        type="button"
                        onClick={() => copyCode(offer.promoCode!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono text-xs font-semibold text-[#14213D] transition-colors"
                      >
                        <span>{offer.promoCode}</span>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">In-store deal</span>
                    )}

                    {biz && (
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'business', businessId: biz.id })}
                        className="px-3.5 py-2 rounded-lg bg-[#14213D] text-white text-xs font-semibold hover:bg-[#2563EB] transition-colors"
                      >
                        View Store
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
