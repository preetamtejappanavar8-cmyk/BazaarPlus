import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Building2, MapPin, Star } from 'lucide-react';
import { AiAssistantPanel } from '../components/AiAssistantPanel';
import { usePortal } from '../context/PortalContext';
import {
  buildBusinessGrowthSeries,
  buildDailyAnalyticsSeries,
  buildMostSearchedCategories,
  buildMostViewedBusinesses,
  buildPopularLocations,
  buildPopularProducts,
  buildRatingDistribution,
  getOverallAverageRating,
} from '../utils/analyticsEngine';
import { formatCompactNumber, formatInr } from '../utils/formatters';

const PIE_COLORS = ['#14213D', '#2563EB', '#FCA311', '#16A34A', '#0284C7', '#64748B'];

export function MarketAnalyticsPage() {
  const { businesses, categories, products, reviews, analytics } = usePortal();
  const [selectedCity, setSelectedCity] = useState<string>('ALL');

  const cities = useMemo(
    () => Array.from(new Set(businesses.map((b) => b.city))).sort(),
    [businesses]
  );

  const scopedBusinesses = useMemo(
    () =>
      selectedCity === 'ALL'
        ? businesses
        : businesses.filter((b) => b.city === selectedCity),
    [businesses, selectedCity]
  );

  const scopedIds = useMemo(
    () => new Set(scopedBusinesses.map((b) => b.id)),
    [scopedBusinesses]
  );

  const scopedEvents = useMemo(
    () =>
      selectedCity === 'ALL'
        ? analytics
        : analytics.filter((e) => scopedIds.has(e.businessId) || e.city === selectedCity),
    [analytics, scopedIds, selectedCity]
  );

  const dailySeries = useMemo(() => buildDailyAnalyticsSeries(scopedEvents), [scopedEvents]);
  const topBusinesses = useMemo(
    () => buildMostViewedBusinesses(scopedEvents, scopedBusinesses, 6),
    [scopedEvents, scopedBusinesses]
  );
  const topCategories = useMemo(
    () => buildMostSearchedCategories(scopedEvents, categories, scopedBusinesses),
    [scopedEvents, categories, scopedBusinesses]
  );
  const locationBreakdown = useMemo(
    () => buildPopularLocations(scopedEvents, scopedBusinesses),
    [scopedEvents, scopedBusinesses]
  );
  const topProducts = useMemo(
    () =>
      buildPopularProducts(
        scopedEvents,
        products,
        scopedBusinesses,
        selectedCity === 'ALL' ? undefined : scopedIds
      ),
    [scopedEvents, products, scopedBusinesses, selectedCity, scopedIds]
  );
  const growthSeries = useMemo(
    () => buildBusinessGrowthSeries(scopedBusinesses),
    [scopedBusinesses]
  );
  const ratingDist = useMemo(
    () => buildRatingDistribution(reviews, selectedCity === 'ALL' ? undefined : scopedIds),
    [reviews, selectedCity, scopedIds]
  );

  const avgRating = useMemo(
    () =>
      getOverallAverageRating(
        scopedBusinesses,
        reviews.filter((r) => scopedIds.has(r.businessId))
      ),
    [scopedBusinesses, reviews, scopedIds]
  );

  const topCityLabel = locationBreakdown[0]?.name || 'All Cities';

  const aiAnalyticsContext = useMemo(
    () => ({
      cityFilter: selectedCity,
      totalRecordedEvents: scopedEvents.length,
      approvedBusinessesCount: scopedBusinesses.filter((b) => b.status === 'approved').length,
      averagePlatformRating: avgRating,
      topViewedBusinesses: topBusinesses,
      topSearchedCategories: topCategories,
      locationActivity: locationBreakdown,
      popularProducts: topProducts,
    }),
    [
      avgRating,
      locationBreakdown,
      scopedBusinesses,
      scopedEvents.length,
      selectedCity,
      topBusinesses,
      topCategories,
      topProducts,
    ]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] mb-1">
            Live Telemetry &amp; Recorded Marketplace Events
          </p>
          <h1 className="font-display text-3xl font-bold text-[#14213D]">
            Market Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every metric below is calculated directly from recorded business views, searches, product clicks, and verified reviews.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="city-analytics-filter" className="text-xs font-medium text-slate-500">
            Region:
          </label>
          <select
            id="city-analytics-filter"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-sm font-medium text-[#14213D]"
          >
            <option value="ALL">All Cities ({cities.length})</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Recorded Interactions</span>
            <Activity className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#14213D] mt-2 tabular-nums">
            {formatCompactNumber(scopedEvents.length)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Profile, search, product &amp; ad events</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Active Businesses</span>
            <Building2 className="w-4 h-4 text-[#16A34A]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#14213D] mt-2 tabular-nums">
            {scopedBusinesses.filter((b) => b.status === 'approved').length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Approved directory storefronts</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Average Customer Rating</span>
            <Star className="w-4 h-4 text-[#FCA311]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#14213D] mt-2 tabular-nums">
            {avgRating > 0 ? `${avgRating.toFixed(1)} / 5.0` : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Across {reviews.filter((r) => scopedIds.has(r.businessId)).length} reviews
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Most Active Hub</span>
            <MapPin className="w-4 h-4 text-[#14213D]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#14213D] mt-2 truncate">
            {topCityLabel}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {locationBreakdown[0]?.value || 0} recorded engagements
          </p>
        </div>
      </div>

      {/* Row 1: Daily Customer Activity + Most Viewed Businesses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-1">
            Daily Customer Engagement Trend
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Profile views, search impressions, and product views over recent days
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="profileViews"
                  name="Profile Views"
                  stroke="#14213D"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="searches"
                  name="Search Impressions"
                  stroke="#2563EB"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="productViews"
                  name="Product Views"
                  stroke="#FCA311"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-1">
            Most Viewed Businesses
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Ranked by combined profile &amp; product view events
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topBusinesses} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={130}
                  tick={{ fontSize: 11, fill: '#1E293B' }}
                />
                <Tooltip />
                <Bar dataKey="value" name="Views" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Most Searched Categories + Popular Locations Pie + Rating Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-1">
            Most Active Categories
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Total recorded customer interactions per industry
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCategories}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={56}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="value" name="Interactions" fill="#14213D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-1">
            Popular Locations Share
          </h2>
          <p className="text-xs text-slate-500 mb-5">Activity breakdown by Indian city</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={locationBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {locationBreakdown.map((entry, idx) => (
                    <Cell key={entry.id} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-1">
            Rating Distribution
          </h2>
          <p className="text-xs text-slate-500 mb-5">Customer review breakdown</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stars" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Reviews" fill="#FCA311" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Popular Products Table + Business Growth Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-4">
            Popular Local Products
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="pb-2.5 font-medium">Product</th>
                  <th className="pb-2.5 font-medium text-right">Price</th>
                  <th className="pb-2.5 font-medium text-right">Recorded Views</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 font-medium text-[#14213D]">{item.name}</td>
                    <td className="py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {typeof item.secondary === 'number' ? formatInr(item.secondary) : '—'}
                    </td>
                    <td className="py-3 text-right font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                      {item.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#14213D] mb-1">
            Business Registration Growth
          </h2>
          <p className="text-xs text-slate-500 mb-5">Cumulative storefronts registered over time</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Total Businesses"
                  stroke="#16A34A"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Market Analytics Explainer */}
      <AiAssistantPanel
        mode="explain_analytics"
        title="AI Market Analytics Advisor"
        subtitle="Translate current marketplace telemetry into plain-language insights and local growth opportunities."
        defaultPrompt="Explain the top trends in our recorded market analytics and suggest 3 actionable insights for local merchants."
        quickPrompts={[
          'Which categories and cities are growing fastest?',
          'Summarize customer engagement patterns this week',
        ]}
        context={aiAnalyticsContext}
      />
    </div>
  );
}
