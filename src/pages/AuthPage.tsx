import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { UserRole } from '../types/portal';
import { isValidIndianPhone } from '../utils/formatters';

export function AuthPage({ initialMode }: { initialMode?: 'login' | 'register' }) {
  const {
    currentUser,
    authMode,
    firebaseConnected,
    loginWithGoogle,
    loginDemoAccount,
    registerDemoAccount,
    resetDemoWorkspace,
    logout,
    navigate,
    notify,
  } = usePortal();

  const [demoTab, setDemoTab] = useState<'switch' | 'register'>(
    initialMode === 'register' ? 'register' : 'switch'
  );
  const [googleRole, setGoogleRole] = useState<UserRole>('customer');
  const [regForm, setRegForm] = useState({
    displayName: '',
    email: '',
    role: 'customer' as 'customer' | 'owner',
    city: 'Bengaluru',
    phone: '+91 98',
  });

  const handleDemoRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regForm.displayName.trim().length < 2) {
      notify('error', 'Please enter your full name (at least 2 characters).');
      return;
    }
    if (!regForm.email.includes('@')) {
      notify('error', 'Please enter a valid email address.');
      return;
    }
    if (regForm.phone.trim() && !isValidIndianPhone(regForm.phone)) {
      notify('error', 'Please enter a valid 10-digit Indian phone number (+91).');
      return;
    }
    registerDemoAccount({
      displayName: regForm.displayName,
      email: regForm.email,
      role: regForm.role,
      city: regForm.city || 'Bengaluru',
      phone: regForm.phone,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl font-bold text-[#14213D]">
          Sign In or Register on BazaarPulse
        </h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Connect using Google Sign-In for cloud-synced Firebase persistence, or explore every Customer, Business Owner, and Administrator workflow immediately using the Demo Workspace.
        </p>
      </div>

      {currentUser && (
        <div className="mb-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#14213D] text-white flex items-center justify-center font-display font-bold">
              {currentUser.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#14213D]">
                Active Session: {currentUser.displayName}
              </p>
              <p className="text-xs text-slate-500">
                {currentUser.email} · Role: <span className="capitalize font-medium">{currentUser.role}</span> ·{' '}
                {authMode === 'firebase' ? 'Firebase Cloud Session' : 'Local Demo Workspace'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                navigate({
                  name:
                    currentUser.role === 'admin'
                      ? 'admin-dashboard'
                      : currentUser.role === 'owner'
                        ? 'owner-dashboard'
                        : 'discover',
                })
              }
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
            >
              Go to Portal
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Production Firebase Authentication */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Production Backend
            </span>
            <span className="text-xs font-medium text-slate-500">
              {firebaseConnected ? 'Cloud Firestore Ready' : 'Cloud Offline Fallback'}
            </span>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-[#14213D]">
              Continue with Google
            </h2>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Authenticates securely via Firebase Authentication and persists profiles, listings, reviews, and favourites in Cloud Firestore.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-2">
              Select Account Role for New Registrations
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setGoogleRole('customer')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  googleRole === 'customer'
                    ? 'border-[#2563EB] bg-blue-50/60 text-[#14213D]'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <User className="w-4 h-4 text-[#2563EB] mb-1.5" />
                <p className="text-xs font-semibold">Customer</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Discover, review &amp; save</p>
              </button>
              <button
                type="button"
                onClick={() => setGoogleRole('owner')}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  googleRole === 'owner'
                    ? 'border-[#2563EB] bg-blue-50/60 text-[#14213D]'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                <Building2 className="w-4 h-4 text-[#FCA311] mb-1.5" />
                <p className="text-xs font-semibold">Business Owner</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Promote &amp; view analytics</p>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loginWithGoogle(googleRole)}
            className="w-full py-3 px-4 rounded-lg bg-[#14213D] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors flex items-center justify-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FCA311]" />
            <span>Sign In with Google ({googleRole === 'owner' ? 'Business Owner' : 'Customer'})</span>
          </button>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
            Admin access for live Firestore moderation is automatically granted when signing in with the authorized administrator Google account.
          </p>
        </section>

        {/* Clearly Separated Demo Workspace */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
                <Sparkles className="w-3.5 h-3.5" />
                Demo Mode · Local Persistence
              </span>
              <h2 className="font-display text-xl font-bold text-[#14213D] mt-0.5">
                Instant Multi-Role Demo Workspace
              </h2>
            </div>

            <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setDemoTab('switch')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  demoTab === 'switch' ? 'bg-white text-[#14213D] shadow-xs' : 'text-slate-600'
                }`}
              >
                Quick Switch
              </button>
              <button
                type="button"
                onClick={() => setDemoTab('register')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  demoTab === 'register' ? 'bg-white text-[#14213D] shadow-xs' : 'text-slate-600'
                }`}
              >
                Register Demo User
              </button>
            </div>
          </div>

          {demoTab === 'switch' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Launch any pre-configured Indian marketplace persona with 1 click. All edits, reviews, offers, and analytics events persist locally in your browser.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => loginDemoAccount('demo_customer_ananya')}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2563EB]">Customer</span>
                    <User className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="font-display text-sm font-bold text-[#14213D] mt-1">
                    Ananya Deshmukh
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bengaluru · Browse, save shops &amp; write reviews
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => loginDemoAccount('demo_owner_arjun')}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-700">Business Owner</span>
                    <Building2 className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="font-display text-sm font-bold text-[#14213D] mt-1">
                    Arjun Kulkarni
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Saffron &amp; Spice Kitchen · Catalog, Offers &amp; Analytics
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => loginDemoAccount('demo_owner_meera')}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-700">Business Owner</span>
                    <Building2 className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="font-display text-sm font-bold text-[#14213D] mt-1">
                    Meera Iyer
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kora Handloom Boutique · Pune Storefront &amp; Ads
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => loginDemoAccount('demo_admin_vikram')}
                  className="p-4 rounded-xl border border-slate-200 hover:border-[#2563EB] text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#16A34A]">Administrator</span>
                    <ShieldCheck className="w-4 h-4 text-slate-400" />
                  </div>
                  <p className="font-display text-sm font-bold text-[#14213D] mt-1">
                    Vikramaditya Rao
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Platform Admin · Approve listings &amp; moderate reviews
                  </p>
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-slate-500">
                  Want a clean slate with the original 16 sample Indian businesses?
                </p>
                <button
                  type="button"
                  onClick={resetDemoWorkspace}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#14213D]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDemoRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Sharma"
                    value={regForm.displayName}
                    onChange={(e) => setRegForm((p) => ({ ...p, displayName: e.target.value }))}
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
                    placeholder="rohan@example.in"
                    value={regForm.email}
                    onChange={(e) => setRegForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Account Role
                  </label>
                  <select
                    value={regForm.role}
                    onChange={(e) =>
                      setRegForm((p) => ({ ...p, role: e.target.value as 'customer' | 'owner' }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    <option value="customer">Customer</option>
                    <option value="owner">Business Owner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={regForm.city}
                    onChange={(e) => setRegForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone (+91)
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98450 12345"
                    value={regForm.phone}
                    onChange={(e) => setRegForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors inline-flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Demo Account &amp; Enter Portal</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
