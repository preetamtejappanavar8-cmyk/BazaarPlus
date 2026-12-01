import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Database,
  FolderTree,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  ShieldAlert,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../context/PortalContext';
import type { AdminDashboardTab } from '../types/portal';
import { buildMostSearchedCategories } from '../utils/analyticsEngine';
import { formatDateShort } from '../utils/formatters';

export function AdminDashboardPage({ initialTab }: { initialTab?: AdminDashboardTab }) {
  const {
    currentUser,
    authMode,
    users,
    businesses,
    categories,
    ads,
    reviews,
    analytics,
    navigate,
    approveBusiness,
    rejectBusiness,
    toggleBusinessVerified,
    deleteBusiness,
    toggleUserStatus,
    addCategory,
    deleteCategory,
    updateAdStatus,
    deleteAdvertisement,
    deleteReview,
    requestConfirm,
    syncDemoCatalogToFirestore,
  } = usePortal();

  const [tab, setTab] = useState<AdminDashboardTab>(initialTab || 'overview');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const pendingBusinesses = useMemo(
    () => businesses.filter((b) => b.status === 'pending'),
    [businesses]
  );
  const categoryStats = useMemo(
    () => buildMostSearchedCategories(analytics, categories, businesses),
    [analytics, categories, businesses]
  );

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-[#14213D]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Sign in with the administrator Google account or switch to Demo Admin in the Sign In page.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'auth', mode: 'login' })}
            className="mt-6 px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold hover:bg-[#2563EB]"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const sidebarItems: Array<{ id: AdminDashboardTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Platform Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'businesses', label: `Businesses (${pendingBusinesses.length} pending)`, icon: <Store className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Owners', icon: <Users className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'ads', label: 'Advertisements', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews Moderation', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'analytics', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await addCategory(catName.trim(), catDesc.trim(), 'Store');
    setCatName('');
    setCatDesc('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
            <div className="px-3 py-2 mb-2 border-b border-slate-100">
              <p className="text-xs font-medium text-[#2563EB]">Administrator Console</p>
              <p className="font-display text-sm font-bold text-[#14213D] truncate mt-0.5">
                {currentUser.displayName}
              </p>
            </div>
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-[#14213D] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#14213D]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>

          {authMode === 'firebase' && (
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-[#14213D]">Cloud Firestore Seed</p>
              <p className="text-xs text-slate-500 mt-1">
                Populate live Cloud Firestore with the sample Indian marketplace catalog.
              </p>
              <button
                type="button"
                onClick={() => void syncDemoCatalogToFirestore()}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Sync Catalog to Firestore</span>
              </button>
            </div>
          )}
        </aside>

        <main className="flex-1 min-w-0 space-y-6">
          {tab === 'overview' && (
            <>
              <h1 className="font-display text-2xl font-bold text-[#14213D]">
                Platform Administration Overview
              </h1>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Users', value: users.length },
                  { label: 'Total Businesses', value: businesses.length },
                  { label: 'Pending Approvals', value: pendingBusinesses.length },
                  { label: 'Active Ads', value: ads.filter((a) => a.status === 'active').length },
                  { label: 'Total Reviews', value: reviews.length },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-4">
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p className="font-mono text-2xl font-bold text-[#14213D] mt-1.5 tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {pendingBusinesses.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
                    Pending Business Approvals ({pendingBusinesses.length})
                  </h2>
                  <div className="space-y-3">
                    {pendingBusinesses.map((b) => (
                      <div key={b.id} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="font-display text-sm font-bold text-[#14213D]">{b.name}</p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {b.categoryName} · {b.city} · Submitted {formatDateShort(b.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void approveBusiness(b.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void rejectBusiness(b.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 bg-white text-xs font-semibold"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
                  Recent Registrations &amp; Activity
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-500">
                        <th className="pb-2.5 font-medium">Name</th>
                        <th className="pb-2.5 font-medium">Role</th>
                        <th className="pb-2.5 font-medium">City</th>
                        <th className="pb-2.5 font-medium">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.slice(0, 8).map((u) => (
                        <tr key={u.uid}>
                          <td className="py-2.5 font-medium text-[#14213D]">{u.displayName}</td>
                          <td className="py-2.5 text-xs capitalize text-slate-600">{u.role}</td>
                          <td className="py-2.5 text-xs text-slate-600">{u.city || 'India'}</td>
                          <td className="py-2.5 text-xs text-slate-500">{formatDateShort(u.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'businesses' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h1 className="font-display text-xl font-bold text-[#14213D] mb-4">
                Business Management ({businesses.length})
              </h1>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="pb-2.5 font-medium">Business</th>
                      <th className="pb-2.5 font-medium">Category</th>
                      <th className="pb-2.5 font-medium">City</th>
                      <th className="pb-2.5 font-medium">Status</th>
                      <th className="pb-2.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {businesses.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="py-3 font-medium text-[#14213D]">{b.name}</td>
                        <td className="py-3 text-xs text-slate-600">{b.categoryName}</td>
                        <td className="py-3 text-xs text-slate-600">{b.city}</td>
                        <td className="py-3 text-xs font-semibold capitalize">
                          <span
                            className={
                              b.status === 'approved'
                                ? 'text-[#16A34A]'
                                : b.status === 'pending'
                                  ? 'text-amber-600'
                                  : 'text-red-600'
                            }
                          >
                            {b.status}
                          </span>
                          {b.isVerified ? ' · Verified' : ''}
                        </td>
                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                          {b.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => void approveBusiness(b.id)}
                              className="text-xs font-semibold text-[#16A34A] hover:underline"
                            >
                              Approve
                            </button>
                          )}
                          {b.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => void rejectBusiness(b.id)}
                              className="text-xs font-semibold text-amber-600 hover:underline"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void toggleBusinessVerified(b.id, !b.isVerified)}
                            className="text-xs font-semibold text-[#2563EB] hover:underline"
                          >
                            {b.isVerified ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              requestConfirm({
                                title: 'Remove Business?',
                                message: `Delete "${b.name}" permanently from the portal?`,
                                onConfirm: () => deleteBusiness(b.id),
                              })
                            }
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h1 className="font-display text-xl font-bold text-[#14213D] mb-4">
                Users &amp; Business Owners ({users.length})
              </h1>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="pb-2.5 font-medium">Name</th>
                      <th className="pb-2.5 font-medium">Email</th>
                      <th className="pb-2.5 font-medium">Role</th>
                      <th className="pb-2.5 font-medium">Status</th>
                      <th className="pb-2.5 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-3 font-medium text-[#14213D]">{u.displayName}</td>
                        <td className="py-3 text-xs text-slate-600">{u.email}</td>
                        <td className="py-3 text-xs capitalize text-slate-600">{u.role}</td>
                        <td className="py-3 text-xs font-semibold capitalize">
                          <span className={u.status === 'active' ? 'text-[#16A34A]' : 'text-red-600'}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {u.uid !== currentUser.uid && (
                            <button
                              type="button"
                              onClick={() => void toggleUserStatus(u.uid)}
                              className="text-xs font-semibold text-[#2563EB] hover:underline"
                            >
                              {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleAddCategory(e)}
                className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Category Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Organic Bakeries"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="Short category summary"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#14213D] text-white text-sm font-semibold hover:bg-[#2563EB]"
                >
                  Add Category
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-xl p-6 divide-y divide-slate-100">
                {categories.map((cat) => (
                  <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-sm font-semibold text-[#14213D]">{cat.name}</p>
                      <p className="text-xs text-slate-500">{cat.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Category?',
                          message: `Delete category "${cat.name}"?`,
                          onConfirm: () => deleteCategory(cat.id),
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'ads' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h1 className="font-display text-xl font-bold text-[#14213D] mb-2">
                Advertisement Monitoring ({ads.length})
              </h1>
              {ads.map((a) => (
                <div key={a.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      Status: <strong className="text-[#14213D]">{a.status}</strong> · {a.placement}
                    </p>
                    <p className="font-display text-sm font-semibold text-[#14213D] mt-0.5">{a.headline}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void updateAdStatus(a.id, a.status === 'flagged' ? 'active' : 'flagged')
                      }
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    >
                      {a.status === 'flagged' ? 'Unflag' : 'Flag Ad'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Delete Advertisement?',
                          message: `Remove "${a.headline}"?`,
                          onConfirm: () => deleteAdvertisement(a.id),
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h1 className="font-display text-xl font-bold text-[#14213D] mb-2">
                Reviews &amp; Content Moderation ({reviews.length})
              </h1>
              {reviews.map((r) => {
                const biz = businesses.find((b) => b.id === r.businessId);
                return (
                  <div key={r.id} className="p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        <strong className="text-[#14213D]">{r.userName}</strong> on{' '}
                        <strong>{biz?.name || r.businessId}</strong> · {r.rating} ★
                      </p>
                      <p className="text-sm text-slate-700 mt-1">{r.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        requestConfirm({
                          title: 'Remove Inappropriate Review?',
                          message: `Delete review by ${r.userName}?`,
                          onConfirm: () => deleteReview(r.id),
                        })
                      }
                      className="p-2 text-slate-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'analytics' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h1 className="font-display text-xl font-bold text-[#14213D] mb-4">
                Category Engagement Breakdown
              </h1>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="value" name="Interactions" fill="#14213D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
