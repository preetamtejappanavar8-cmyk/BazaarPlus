import React, { useState } from 'react';
import { BarChart3, Building2, Mail, MapPin, Phone, Send, ShieldCheck, Users } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { isValidIndianPhone } from '../utils/formatters';

export function AboutPage() {
  const { currentUser, submitContactInquiry, navigate, notify } = usePortal();
  const [form, setForm] = useState({
    name: currentUser?.displayName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      notify('error', 'Please complete your name, email address, and message.');
      return;
    }
    if (form.phone.trim() && !isValidIndianPhone(form.phone)) {
      notify('error', 'Please enter a valid 10-digit Indian phone number (+91).');
      return;
    }
    submitContactInquiry({
      businessId: 'platform_support',
      businessName: 'BazaarPulse Support Desk',
      senderName: form.name.trim(),
      senderEmail: form.email.trim(),
      senderPhone: form.phone.trim(),
      message: form.message.trim(),
    });
    setSubmitted(true);
    setForm((p) => ({ ...p, message: '' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Header */}
      <section className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          About BazaarPulse
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14213D] mt-2 leading-tight">
          Empowering Neighbourhood Commerce with Transparent Discovery &amp; Market Analytics
        </h1>
        <p className="text-base text-slate-600 mt-4 leading-relaxed">
          BazaarPulse connects independent Indian shopkeepers, artisans, clinics, and service studios with local shoppers through verified profiles, seasonal offers, and real-time performance telemetry.
        </p>
      </section>

      {/* 3-Role Platform Architecture */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <Users className="w-6 h-6 text-[#2563EB] mb-3" />
          <h2 className="font-display text-lg font-bold text-[#14213D]">For Local Customers</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Search verified businesses by city, category, rating, and live open status. Compare product pricing in ₹, redeem promo codes, view interactive map locations, and leave trusted reviews.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <Building2 className="w-6 h-6 text-[#FCA311] mb-3" />
          <h2 className="font-display text-lg font-bold text-[#14213D]">For Business Owners</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Publish storefronts, maintain product &amp; service catalogs, launch targeted local advertisements, and monitor profile views, product clicks, and ad CTR inside a dedicated Owner Studio.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <ShieldCheck className="w-6 h-6 text-[#16A34A] mb-3" />
          <h2 className="font-display text-lg font-bold text-[#14213D]">For Administrators</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Ensure directory quality through listing approval workflows, category governance, advertisement moderation, user status controls, and city-wide market analytics.
          </p>
        </div>
      </section>

      {/* Contact Us + Support Details */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-[#14213D] text-white rounded-xl p-7 space-y-5">
          <h2 className="font-display text-xl font-bold">Contact Support &amp; Partnerships</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Questions about onboarding your local shop, verifying a storefront, or reviewing city market analytics? Reach our team directly.
          </p>
          <div className="space-y-3 text-sm text-slate-200 pt-2">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#FCA311] shrink-0 mt-0.5" />
              <span>42 Residency Road, Ashok Nagar, Bengaluru, Karnataka 560025</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#FCA311] shrink-0" />
              <span className="font-mono text-xs">+91 80 4092 1100</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#FCA311] shrink-0" />
              <span>support@bazaarpulse.in</span>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-700 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'discover' })}
              className="px-4 py-2 rounded-lg bg-[#FCA311] text-[#14213D] text-xs font-bold hover:bg-amber-400"
            >
              Explore Directory
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'analytics' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-600 text-xs font-medium text-white hover:bg-slate-800"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>View Market Pulse</span>
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#14213D]">Send Us a Message</h2>
          {submitted && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
              Your inquiry has been logged with BazaarPulse Support Desk. We will respond shortly.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Your full name"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@example.in"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Number (Optional, +91)
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="+91 98450 12345"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Tell us how we can assist your business or customer experience..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Submit Inquiry</span>
          </button>
        </form>
      </section>
    </div>
  );
}
