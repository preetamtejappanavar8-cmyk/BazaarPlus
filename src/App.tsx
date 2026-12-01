import React, { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FeedbackOverlays } from './components/FeedbackOverlays';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PortalProvider, usePortal } from './context/PortalContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { BusinessDetailPage } from './pages/BusinessDetailPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { HomePage } from './pages/HomePage';
import { MarketAnalyticsPage } from './pages/MarketAnalyticsPage';
import { OffersPage } from './pages/OffersPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { SavedPage } from './pages/SavedPage';

function PortalShell({ quotaExceeded }: { quotaExceeded: boolean }) {
  const { route } = usePortal();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar />

      <main className="flex-1">
        {route.name === 'home' && <HomePage />}
        {route.name === 'discover' && (
          <DiscoverPage
            initialCategoryId={route.categoryId}
            initialCity={route.city}
            initialQuery={route.query}
            quotaExceeded={quotaExceeded}
          />
        )}
        {route.name === 'business' && (
          <BusinessDetailPage businessId={route.businessId} quotaExceeded={quotaExceeded} />
        )}
        {route.name === 'offers' && <OffersPage />}
        {route.name === 'analytics' && <MarketAnalyticsPage />}
        {route.name === 'owner-dashboard' && <OwnerDashboardPage initialTab={route.tab} />}
        {route.name === 'admin-dashboard' && <AdminDashboardPage initialTab={route.tab} />}
        {route.name === 'saved' && <SavedPage />}
        {route.name === 'about' && <AboutPage />}
        {route.name === 'auth' && <AuthPage initialMode={route.mode} />}
      </main>

      <Footer />
      <FeedbackOverlays />
    </div>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  return (
    <ErrorBoundary>
      <PortalProvider>
        <PortalShell quotaExceeded={quotaExceeded} />
      </PortalProvider>
    </ErrorBoundary>
  );
}
