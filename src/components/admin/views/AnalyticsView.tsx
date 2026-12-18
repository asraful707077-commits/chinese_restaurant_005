import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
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
import { Download, Printer } from 'lucide-react';
import type { AdminAnalyticsPayload, RestaurantSettings } from '../../../types';
import { formatMoney } from '../../../lib/api';

interface AnalyticsViewProps {
  analytics: AdminAnalyticsPayload | null;
  settings: RestaurantSettings;
  range: string;
  onChangeRange: (range: string, from?: string, to?: string) => void;
  adminDark: boolean;
  onExportCsv: (type: 'analytics' | 'expenses') => void;
}

const COLORS = ['#0d9488', '#18181b', '#d97706', '#6366f1', '#e11d48', '#64748b'];
const RANGES = [
  ['today', 'Today'],
  ['yesterday', 'Yesterday'],
  ['7d', 'Last 7d'],
  ['30d', 'Last 30d'],
  ['90d', 'Last 90d'],
  ['year', 'This Year'],
] as const;

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  analytics,
  settings,
  range,
  onChangeRange,
  adminDark,
  onExportCsv,
}) => {
  const [section, setSection] = useState<'revenue' | 'orders' | 'products' | 'customers' | 'financial'>('revenue');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const sym = settings.currencySymbol;
  const s = analytics?.summary;
  const tooltipStyle = {
    backgroundColor: adminDark ? '#181c20' : '#ffffff',
    borderColor: adminDark ? '#2b3238' : '#e5e7eb',
    borderRadius: 12,
    fontSize: 12,
  };
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#14191c]';

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Business Intelligence &amp; Analytics</h2>
          <p className="text-xs text-neutral-500">
            Real database-derived figures ({analytics?.fromDate} → {analytics?.toDate}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-neutral-200/70 p-1 dark:bg-neutral-900">
            {RANGES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeRange(id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-medium cursor-pointer transition-colors ${
                  range === id
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                    : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onExportCsv('analytics')}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
        </div>
      </div>

      {/* Custom Date Range */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-500">Custom Range:</span>
        <input
          type="date"
          value={customFrom}
          onChange={(e) => setCustomFrom(e.target.value)}
          className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 dark:border-neutral-700 dark:bg-[#14191c]"
        />
        <span>→</span>
        <input
          type="date"
          value={customTo}
          onChange={(e) => setCustomTo(e.target.value)}
          className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 dark:border-neutral-700 dark:bg-[#14191c]"
        />
        <button
          type="button"
          disabled={!customFrom || !customTo}
          onClick={() => onChangeRange('custom', customFrom, customTo)}
          className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-white disabled:opacity-40 cursor-pointer dark:bg-neutral-100 dark:text-neutral-900"
        >
          Apply
        </button>
      </div>

      {/* Analytical Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-3 dark:border-neutral-800">
        {([
          ['revenue', 'Revenue Analytics'],
          ['orders', 'Order Analytics'],
          ['products', 'Product & Combo Analytics'],
          ['customers', 'Customer Analytics'],
          ['financial', 'Financial & Operations'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`rounded-full px-4 py-2 text-xs font-medium cursor-pointer ${
              section === id
                ? 'bg-teal-600 text-white'
                : 'border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-[#14191c] dark:text-neutral-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. REVENUE */}
      {section === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Gross Revenue</p>
              <p className="mt-1.5 font-mono-tabular text-xl font-semibold">{formatMoney(s?.grossRevenue || 0, sym)}</p>
            </div>
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Net Revenue</p>
              <p className="mt-1.5 font-mono-tabular text-xl font-semibold">{formatMoney(s?.netRevenue || 0, sym)}</p>
            </div>
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Total Expenses</p>
              <p className="mt-1.5 font-mono-tabular text-xl font-semibold text-rose-600">{formatMoney(s?.expenses || 0, sym)}</p>
            </div>
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Est. Profit</p>
              <p className="mt-1.5 font-mono-tabular text-xl font-semibold text-teal-600">
                {formatMoney(s?.estimatedProfit || 0, sym)}
              </p>
              {!s?.hasCompleteCostData && (
                <p className="mt-1 text-[10px] text-amber-600">Add cost prices on all dishes for exact margins.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className={`${cardCls} lg:col-span-8`}>
              <h3 className="mb-4 text-sm font-semibold">Revenue vs Expenses &amp; Cash Flow</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={analytics?.revenueSeries || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#737373" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#737373" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="revenue" name="Revenue" fill="#0d9488" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#e11d48" radius={[8, 8, 0, 0]} />
                    <Line type="monotone" dataKey="profit" name="Cash Flow" stroke="#6366f1" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${cardCls} lg:col-span-4`}>
              <h3 className="mb-4 text-sm font-semibold">Payment Method Share</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.paymentBreakdown || []}
                      dataKey="amount"
                      nameKey="method"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {(analytics?.paymentBreakdown || []).map((entry, idx) => (
                        <Cell key={entry.method} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className={cardCls}>
            <h3 className="mb-4 text-sm font-semibold">Monthly Revenue Comparison</h3>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.monthlySeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#737373" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#737373" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="revenue" name="Monthly Revenue" fill="#18181b" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expenses" name="Monthly Expenses" fill="#d97706" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 2. ORDERS */}
      {section === 'orders' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={`${cardCls} lg:col-span-6`}>
            <h3 className="mb-4 text-sm font-semibold">Peak Ordering Hours</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.peakHours || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                  <XAxis dataKey="hour" tick={{ fontSize: 11 }} stroke="#737373" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#737373" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="orders" fill="#0d9488" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${cardCls} lg:col-span-6`}>
            <h3 className="mb-4 text-sm font-semibold">Orders by Weekday</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics?.weekdaySeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#737373" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#737373" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="orders" stroke="#6366f1" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${cardCls} lg:col-span-6`}>
            <h3 className="mb-4 text-sm font-semibold">Delivery vs Pickup</h3>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.fulfillmentBreakdown || []}
                    dataKey="revenue"
                    nameKey="type"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={4}
                  >
                    {(analytics?.fulfillmentBreakdown || []).map((entry, idx) => (
                      <Cell key={entry.type} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${cardCls} lg:col-span-6`}>
            <h3 className="mb-4 text-sm font-semibold">Operational KPIs</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-[16px] bg-neutral-50 p-4 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Avg Order Value</p>
                <p className="mt-1 font-mono-tabular text-xl font-semibold">{formatMoney(s?.averageOrderValue || 0, sym)}</p>
              </div>
              <div className="rounded-[16px] bg-neutral-50 p-4 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Cancellation Rate</p>
                <p className="mt-1 font-mono-tabular text-xl font-semibold">{s?.cancellationRatePct || 0}%</p>
              </div>
              <div className="rounded-[16px] bg-neutral-50 p-4 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Avg Kitchen Prep</p>
                <p className="mt-1 font-mono-tabular text-xl font-semibold">{s?.avgPrepMinutes || 0} min</p>
              </div>
              <div className="rounded-[16px] bg-neutral-50 p-4 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Completed Orders</p>
                <p className="mt-1 font-mono-tabular text-xl font-semibold">{s?.completedOrders || 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. PRODUCTS */}
      {section === 'products' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className={`${cardCls} lg:col-span-7`}>
              <h3 className="mb-4 text-sm font-semibold">Category Performance</h3>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={(analytics?.categoryPerformance || []).slice(0, 8)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                    <XAxis type="number" tick={{ fontSize: 11 }} stroke="#737373" />
                    <YAxis dataKey="category" type="category" width={120} tick={{ fontSize: 11 }} stroke="#737373" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="revenue" fill="#0d9488" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${cardCls} lg:col-span-5`}>
              <h3 className="mb-4 text-sm font-semibold">Popular Food Combinations</h3>
              <div className="space-y-2.5 text-xs">
                {(analytics?.popularCombos || []).length === 0 ? (
                  <p className="text-neutral-500">Not enough multi-item orders in range yet.</p>
                ) : (
                  (analytics?.popularCombos || []).map((c) => (
                    <div
                      key={c.pair}
                      className="flex items-center justify-between rounded-[14px] bg-neutral-50 px-3.5 py-2.5 dark:bg-neutral-900/60"
                    >
                      <span className="font-medium pr-2">{c.pair}</span>
                      <span className="rounded-full bg-teal-100 px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
                        {c.count}×
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className={cardCls}>
            <h3 className="mb-4 text-sm font-semibold">Ranked Dish Performance &amp; Margin</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Dish</th>
                    <th className="py-2 pr-3 font-medium">Units Sold</th>
                    <th className="py-2 pr-3 font-medium">Revenue</th>
                    <th className="py-2 pr-3 font-medium">Est. Cost</th>
                    <th className="py-2 text-right font-medium">Gross Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                  {(analytics?.productRanking || []).map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 font-medium">{p.name}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular">{p.units}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular">{formatMoney(p.revenue, sym)}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-neutral-500">{formatMoney(p.cost, sym)}</td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold text-teal-600">
                        {p.marginPct !== null ? `${p.marginPct}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. CUSTOMERS */}
      {section === 'customers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Total Customers</p>
              <p className="mt-1.5 font-mono-tabular text-2xl font-semibold">{s?.totalCustomers || 0}</p>
            </div>
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">New vs Returning</p>
              <p className="mt-1.5 font-mono-tabular text-xl font-semibold">
                {s?.newCustomers || 0} / {s?.returningCustomers || 0}
              </p>
            </div>
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Repeat Rate</p>
              <p className="mt-1.5 font-mono-tabular text-2xl font-semibold">{s?.repeatRatePct || 0}%</p>
            </div>
            <div className={cardCls}>
              <p className="text-[11px] uppercase tracking-wider text-neutral-500">Avg Spend</p>
              <p className="mt-1.5 font-mono-tabular text-2xl font-semibold">{formatMoney(s?.avgCustomerSpend || 0, sym)}</p>
            </div>
          </div>

          <div className={cardCls}>
            <h3 className="mb-4 text-sm font-semibold">Top Customers by Revenue</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Guest</th>
                    <th className="py-2 pr-3 font-medium">Email</th>
                    <th className="py-2 pr-3 font-medium">Segment</th>
                    <th className="py-2 pr-3 font-medium">Orders</th>
                    <th className="py-2 text-right font-medium">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                  {(analytics?.topCustomers || []).map((c) => (
                    <tr key={c.email}>
                      <td className="py-2.5 pr-3 font-medium">{c.name}</td>
                      <td className="py-2.5 pr-3 text-neutral-500">{c.email}</td>
                      <td className="py-2.5 pr-3">
                        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium dark:bg-neutral-800">
                          {c.segment}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono-tabular">{c.orders}</td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold">
                        {formatMoney(c.spent, sym)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. FINANCIAL & OPS */}
      {section === 'financial' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className={`${cardCls} lg:col-span-6`}>
            <h3 className="mb-4 text-sm font-semibold">Revenue vs Cash Flow Breakdown</h3>
            <div className="space-y-3 text-xs">
              {[
                ['Gross Revenue (incl. fees & tax)', s?.grossRevenue || 0, 'text-neutral-900 dark:text-white'],
                ['Less: Discounts Applied', -(s?.discounts || 0), 'text-amber-600'],
                ['Less: Refunds Issued', -(s?.refunds || 0), 'text-rose-600'],
                ['Taxes Collected (pass-through)', s?.taxes || 0, 'text-neutral-500'],
                ['Delivery Fee Revenue', s?.deliveryRevenue || 0, 'text-neutral-700 dark:text-neutral-300'],
                ['Less: Ingredient COGS (est.)', -(s?.estimatedCogs || 0), 'text-rose-600'],
                ['Less: Recorded Operating Expenses', -(s?.expenses || 0), 'text-rose-600'],
                ['Estimated Operating Profit', s?.estimatedProfit || 0, 'text-teal-600 font-bold'],
              ].map(([label, val, cls]) => (
                <div
                  key={String(label)}
                  className="flex items-center justify-between border-b border-neutral-100 pb-2 last:border-0 dark:border-neutral-800"
                >
                  <span>{label}</span>
                  <span className={`font-mono-tabular font-semibold ${cls}`}>
                    {Number(val) < 0 ? '-' : ''}
                    {formatMoney(Math.abs(Number(val)), sym)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={`${cardCls} lg:col-span-6`}>
            <h3 className="mb-4 text-sm font-semibold">Expense Categories</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.expenseBreakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} stroke="#737373" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#737373" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="amount" fill="#e11d48" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
