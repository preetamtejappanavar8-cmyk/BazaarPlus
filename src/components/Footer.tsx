import React from 'react';
import { usePortal } from '../context/PortalContext';

export function Footer() {
  const { navigate, categories } = usePortal();

  return (
    <footer className="bg-[#14213D] text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-xl font-bold text-white">BazaarPulse</p>
          <p className="text-sm text-slate-300/90 mt-3 leading-relaxed">
            Local Business Promotion and Market Analytics Portal connecting neighbourhood storefronts, service providers, and community shoppers across India.
          </p>
          <p className="text-xs text-slate-400 mt-4">
            Bengaluru · Pune · Mumbai · New Delhi · Hyderabad · Jaipur
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white mb-4">Marketplace</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button type="button" onClick={() => navigate({ name: 'home' })} className="hover:text-white transition-colors">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate({ name: 'discover' })} className="hover:text-white transition-colors">
                Explore Businesses
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate({ name: 'offers' })} className="hover:text-white transition-colors">
                Offers & Promotions
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate({ name: 'analytics' })} className="hover:text-white transition-colors">
                Market Analytics
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white mb-4">Popular Categories</h4>
          <ul className="space-y-2.5 text-sm">
            {categories.slice(0, 5).map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'discover', categoryId: cat.id })}
                  className="hover:text-white transition-colors text-left"
                >
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white mb-4">Portals & Contact</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button type="button" onClick={() => navigate({ name: 'auth', mode: 'register' })} className="hover:text-white transition-colors">
                Register Business / Customer
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate({ name: 'owner-dashboard' })} className="hover:text-white transition-colors">
                Business Owner Dashboard
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate({ name: 'admin-dashboard' })} className="hover:text-white transition-colors">
                Administrator Console
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate({ name: 'about' })} className="hover:text-white transition-colors">
                About Us & Contact
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} BazaarPulse Local Marketplace. All prices in Indian Rupees (₹).</p>
          <p>Built for local commerce discovery and transparent market analytics.</p>
        </div>
      </div>
    </footer>
  );
}
