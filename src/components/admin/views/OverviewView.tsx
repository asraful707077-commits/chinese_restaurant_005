import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import type {
  AdminAnalyticsPayload,
  CustomerReview,
  DashboardWidgetConfig,
  IngredientItem,
  Order,
  RestaurantSettings,
} from '../../../types';
import { formatMoney } from '../../../lib/api';

interface OverviewViewProps {
  analytics: AdminAnalyticsPayload | null;
  orders: Order[];
  ingredients: IngredientItem[];
  reviews: CustomerReview[];
  widgets: DashboardWidgetConfig[];
  settings: RestaurantSettings;
  adminDark: boolean;
  onSaveWidgets: (next: DashboardWidgetConfig[]) => Promise<void>;
  onNavigateTab: (tab: string) => void;
}

const PIE_COLORS = ['#18181b', '#0d9488', '#d97706', '#6366f1', '#e11d48', '#64748b'];

export const OverviewView: React.FC<OverviewViewProps> = ({
  analytics,
  orders,
  ingredients,
  reviews,
  widgets,
  settings,
  adminDark,
  onSaveWidgets,
  onNavigateTab,
}) => {
  const [customizing, setCustomizing] = useState(false);
  const sym = settings.currencySymbol;
  const sorted = [...widgets].sort((a, b) => a.order - b.order);
  const lowStock = ingredients.filter((i) => i.stockQty <= i.minStock);

  const toggleWidget = async (id: string) => {
    const next = sorted.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w));
    await onSaveWidgets(next);
  };

  const moveWidget = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    const reordered = copy.map((w, i) => ({ ...w, order: i + 1 }));
    await onSaveWidgets(reordered);
  };

  const cycleSize = async (id: string) => {
    const orderSizes: DashboardWidgetConfig['size'][] = ['sm', 'md', 'lg', 'full'];
    const next = sorted.map((w) => {
      if (w.id !== id) return w;
      const curIdx = orderSizes.indexOf(w.size);
      return { ...w, size: orderSizes[(curIdx + 1) % orderSizes.length] };
    });
    await onSaveWidgets(next);
  };

  const colClass = (size: DashboardWidgetConfig['size']) => {
    if (size === 'sm') return 'col-span-12 sm:col-span-6 xl:col-span-3';
    if (size === 'md') return 'col-span-12 lg:col-span-5';
    if (size === 'lg') return 'col-span-12 lg:col-span-7';
    return 'col-span-12';
  };

  const summary = analytics?.summary;
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  const renderWidget = (w: DashboardWidgetConfig) => {
    switch (w.id) {
      case 'revenue_overview':
        return (
          <div className={cardCls}>
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Gross Revenue (30d)
            </p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold">
              {formatMoney(summary?.grossRevenue || 0, sym)}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Net: {formatMoney(summary?.netRevenue || 0, sym)} · Avg order{' '}
              {formatMoney(summary?.averageOrderValue || 0, sym)}
            </p>
          </div>
        );
      case 'today_orders':
        return (
          <div className={cardCls}>
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Orders Volume
            </p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold">
              {summary?.totalOrders ?? orders.length}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Completed: {summary?.completedOrders || 0} · Cancelled: {summary?.cancelledOrders || 0}
            </p>
          </div>
        );
      case 'pending_orders': {
        const active = orders.filter((o) =>
          ['pending', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)
        ).length;
        return (
          <button
            type="button"
            onClick={() => onNavigateTab('kitchen')}
            className={`${cardCls} text-left hover:border-neutral-400 dark:hover:border-neutral-600 cursor-pointer`}
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Active Kitchen Queue
            </p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold">{active}</p>
            <p className="mt-1 text-xs text-teal-600 dark:text-teal-400">
              Open Kitchen Display →
            </p>
          </button>
        );
      }
      case 'active_reservations':
        return (
          <button
            type="button"
            onClick={() => onNavigateTab('reservations')}
            className={`${cardCls} text-left hover:border-neutral-400 dark:hover:border-neutral-600 cursor-pointer`}
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
              Table Utilization
            </p>
            <p className="mt-2 font-mono-tabular text-2xl font-semibold">
              {summary?.tableUtilizationPct ?? 0}%
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Reservation occupancy: {summary?.reservationOccupancyPct ?? 0}%
            </p>
          </button>
        );
      case 'sales_chart':
        return (
          <div className={cardCls}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Revenue vs Expenses Trend</h3>
              <button
                type="button"
                onClick={() => onNavigateTab('analytics')}
                className="text-xs font-medium text-teal-600 hover:underline cursor-pointer dark:text-teal-400"
              >
                Full BI Report
              </button>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.revenueSeries || []}>
                  <defs>
                    <linearGradient id="ovRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={adminDark ? '#262d31' : '#e5e7eb'} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#737373" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#737373" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: adminDark ? '#181c20' : '#ffffff',
                      borderColor: adminDark ? '#2b3238' : '#e5e7eb',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#0d9488"
                    strokeWidth={2}
                    fill="url(#ovRevGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#e11d48"
                    strokeWidth={1.8}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      case 'order_status':
        return (
          <div className={cardCls}>
            <h3 className="mb-3 text-sm font-semibold">Order Status Distribution</h3>
            <div className="h-[240px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.orderStatusBreakdown || []}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {(analytics?.orderStatusBreakdown || []).map((entry, idx) => (
                      <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      case 'popular_dishes':
        return (
          <div className={cardCls}>
            <h3 className="mb-3 text-sm font-semibold">Best-Selling Dishes</h3>
            <div className="space-y-3">
              {(analytics?.productRanking || []).slice(0, 5).map((p, i) => (
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-mono-tabular text-[11px] font-semibold dark:bg-neutral-800">
                      {i + 1}
                    </span>
                    <div className="truncate">
                      <p className="font-medium truncate">{p.name}</p>
                      <p className="text-[11px] text-neutral-500">{p.units} sold</p>
                    </div>
                  </div>
                  <span className="font-mono-tabular font-semibold shrink-0 ml-2">
                    {formatMoney(p.revenue, sym)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'recent_transactions':
        return (
          <div className={cardCls}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Recent Transactions</h3>
              <button
                type="button"
                onClick={() => onNavigateTab('all_orders')}
                className="text-xs font-medium text-teal-600 hover:underline cursor-pointer dark:text-teal-400"
              >
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Order</th>
                    <th className="py-2 pr-3 font-medium">Guest</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                  {orders.slice(0, 6).map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 pr-3 font-mono-tabular font-medium">{o.orderNumber}</td>
                      <td className="py-2.5 pr-3">{o.customerName}</td>
                      <td className="py-2.5 pr-3 capitalize">{o.status.replace(/_/g, ' ')}</td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold">
                        {formatMoney(o.total, sym)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'low_stock':
        return (
          <div className={cardCls}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Low-Stock Alerts ({lowStock.length})
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('inventory')}
                className="text-xs font-medium text-teal-600 hover:underline cursor-pointer dark:text-teal-400"
              >
                Restock
              </button>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-xs text-neutral-500">All tracked ingredients are above minimum threshold.</p>
            ) : (
              <div className="space-y-2.5">
                {lowStock.map((i) => (
                  <div
                    key={i.id}
                    className="flex items-center justify-between rounded-[14px] border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/30"
                  >
                    <div>
                      <p className="font-medium text-neutral-900 dark:text-neutral-100">{i.name}</p>
                      <p className="text-[11px] text-neutral-500">{i.supplier}</p>
                    </div>
                    <span className="font-mono-tabular font-semibold text-amber-700 dark:text-amber-300">
                      {i.stockQty}/{i.minStock} {i.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'recent_reviews':
        return (
          <div className={cardCls}>
            <h3 className="mb-3 text-sm font-semibold">Recent Guest Reviews</h3>
            <div className="space-y-3">
              {reviews.slice(0, 4).map((r) => (
                <div key={r.id} className="rounded-[14px] bg-neutral-50 p-3 text-xs dark:bg-neutral-900/60">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{r.customerName}</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500 font-mono-tabular">
                      <Star className="h-3 w-3 fill-current" />
                      {r.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-neutral-600 dark:text-neutral-300">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'customer_activity':
        return (
          <div className={cardCls}>
            <h3 className="mb-3 text-sm font-semibold">Customer Snapshot</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-[14px] bg-neutral-50 p-3 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Total Customers</p>
                <p className="mt-1 font-mono-tabular text-lg font-semibold">{summary?.totalCustomers || 0}</p>
              </div>
              <div className="rounded-[14px] bg-neutral-50 p-3 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Repeat Rate</p>
                <p className="mt-1 font-mono-tabular text-lg font-semibold">{summary?.repeatRatePct || 0}%</p>
              </div>
            </div>
          </div>
        );
      case 'business_performance':
        return (
          <div className={cardCls}>
            <h3 className="mb-3 text-sm font-semibold">Profit &amp; Margin Summary</h3>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-[14px] bg-neutral-50 p-3 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Est. COGS</p>
                <p className="mt-1 font-mono-tabular text-base font-semibold">
                  {formatMoney(summary?.estimatedCogs || 0, sym)}
                </p>
              </div>
              <div className="rounded-[14px] bg-neutral-50 p-3 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Operating Exp.</p>
                <p className="mt-1 font-mono-tabular text-base font-semibold">
                  {formatMoney(summary?.expenses || 0, sym)}
                </p>
              </div>
              <div className="rounded-[14px] bg-neutral-50 p-3 dark:bg-neutral-900/60">
                <p className="text-neutral-500">Est. Net Profit</p>
                <p className="mt-1 font-mono-tabular text-base font-semibold">
                  {formatMoney(summary?.estimatedProfit || 0, sym)}
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Executive Overview</h2>
          <p className="text-xs text-neutral-500">
            Customizable workspace powered directly by live orders, expenses, reservations, and inventory.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCustomizing((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:bg-[#14191c] dark:hover:bg-neutral-800 cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{customizing ? 'Done Customizing' : 'Customize Widgets'}</span>
        </button>
      </div>

      {customizing && (
        <div className="rounded-[22px] border border-dashed border-neutral-300 bg-white p-5 dark:border-neutral-700 dark:bg-[#14191c]">
          <p className="mb-3 text-xs font-semibold">
            Toggle visibility, reorder, or resize dashboard widgets (saved automatically):
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((w, idx) => (
              <div
                key={w.id}
                className="flex items-center justify-between rounded-[14px] border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-800"
              >
                <button
                  type="button"
                  onClick={() => toggleWidget(w.id)}
                  className="inline-flex items-center gap-2 truncate cursor-pointer"
                >
                  {w.visible ? (
                    <Eye className="h-3.5 w-3.5 text-teal-600" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-neutral-400" />
                  )}
                  <span className={w.visible ? 'font-medium' : 'text-neutral-400'}>{w.title}</span>
                </button>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={() => cycleSize(w.id)}
                    className="rounded-full bg-neutral-100 px-2 py-0.5 font-mono-tabular text-[10px] uppercase dark:bg-neutral-800 cursor-pointer"
                  >
                    {w.size}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(idx, -1)}
                    className="p-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(idx, 1)}
                    className="p-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-12 gap-5">
        {sorted
          .filter((w) => w.visible)
          .map((w) => (
            <div key={w.id} className={colClass(w.size)}>
              {renderWidget(w)}
            </div>
          ))}
      </div>
    </div>
  );
};
