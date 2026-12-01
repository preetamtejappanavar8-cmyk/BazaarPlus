import React, { useState } from 'react';
import { Bell, Menu, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function Navbar() {
  const {
    route,
    navigate,
    currentUser,
    notifications,
    markNotificationRead,
    logout,
  } = usePortal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navItems: Array<{ label: string; route: Parameters<typeof navigate>[0]; active: boolean }> = [
    { label: 'Home', route: { name: 'home' }, active: route.name === 'home' },
    {
      label: 'Explore',
      route: { name: 'discover' },
      active: route.name === 'discover' || route.name === 'business',
    },
    { label: 'Offers', route: { name: 'offers' }, active: route.name === 'offers' },
    { label: 'Analytics', route: { name: 'analytics' }, active: route.name === 'analytics' },
    { label: 'About', route: { name: 'about' }, active: route.name === 'about' },
  ];

  const handlePrimaryAction = () => {
    if (!currentUser) {
      navigate({ name: 'auth', mode: 'login' });
    } else if (currentUser.role === 'admin') {
      navigate({ name: 'admin-dashboard' });
    } else if (currentUser.role === 'owner') {
      navigate({ name: 'owner-dashboard' });
    } else {
      navigate({ name: 'saved' });
    }
    setMobileOpen(false);
  };

  const primaryLabel = !currentUser
    ? 'Sign In'
    : currentUser.role === 'admin'
      ? 'Admin Panel'
      : currentUser.role === 'owner'
        ? 'Owner Studio'
        : 'Saved Shops';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="font-display text-xl font-bold tracking-tight text-[#14213D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md px-1"
        >
          BazaarPulse
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigate(item.route)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                item.active
                  ? 'border-[#2563EB] text-[#14213D] font-semibold'
                  : 'border-transparent hover:text-[#14213D] hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary Action (+ functional notifications when signed in) */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-lg text-slate-600 hover:text-[#14213D] hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FCA311] text-[#14213D] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-sm font-semibold text-[#14213D]">
                      Notifications
                    </h3>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      No notifications yet.
                    </p>
                  ) : (
                    <ul className="space-y-2.5 max-h-64 overflow-y-auto">
                      {notifications.slice(0, 6).map((n) => (
                        <li
                          key={n.id}
                          onClick={() => void markNotificationRead(n.id)}
                          className={`p-2.5 rounded-lg border cursor-pointer transition-colors ${
                            n.isRead
                              ? 'border-slate-100 bg-slate-50/50 text-slate-500'
                              : 'border-blue-100 bg-blue-50/40 text-[#1E293B]'
                          }`}
                        >
                          <p className="text-xs font-semibold">{n.title}</p>
                          <p className="text-xs mt-0.5 leading-relaxed">{n.message}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handlePrimaryAction}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#14213D] text-white text-sm font-medium hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0"
          >
            {primaryLabel}
          </button>

          {currentUser && (
            <button
              type="button"
              onClick={() => void logout()}
              className="hidden lg:inline-flex items-center justify-center px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                navigate(item.route);
                setMobileOpen(false);
              }}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                item.active
                  ? 'bg-slate-100 text-[#14213D] font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full px-4 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-medium"
            >
              {primaryLabel}
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  void logout();
                  setMobileOpen(false);
                }}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium"
              >
                Sign Out ({currentUser.displayName})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
