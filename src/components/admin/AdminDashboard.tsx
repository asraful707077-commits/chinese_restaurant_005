import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type {
  AdminAnalyticsPayload,
  AdminNotification,
  AdminPermission,
  AdminRole,
  AdminUserProfile,
  AuditLogEntry,
  BannerPromo,
  Campaign,
  Category,
  CmsConfig,
  CmsVersionSnapshot,
  Coupon,
  CustomerReview,
  DashboardWidgetConfig,
  DesignSystemConfig,
  DiningTable,
  ExpenseRecord,
  IngredientItem,
  NewsletterSubscriber,
  NotificationPrefs,
  Order,
  Product,
  PurchaseRecord,
  Reservation,
  RestaurantSettings,
  UserProfile,
} from '../../types';
import { ADMIN_NAV_GROUPS, FLAT_ADMIN_ITEMS } from './adminNav';
import { OverviewView } from './views/OverviewView';
import { AnalyticsView } from './views/AnalyticsView';
import { OperationsView } from './views/OperationsView';
import { MenuInventoryView } from './views/MenuInventoryView';
import { CustomersMarketingView } from './views/CustomersMarketingView';
import { CmsBuilderView } from './views/CmsBuilderView';
import { DesignThemeView } from './views/DesignThemeView';
import { FinanceSettingsView } from './views/FinanceSettingsView';

interface AdminDashboardProps {
  token: string;
  adminUser: AdminUserProfile | null;
  permissions: AdminPermission[];
  categories: Category[];
  products: Product[];
  settings: RestaurantSettings;
  onSettingsUpdated: (settings: RestaurantSettings) => void;
  onCatalogChanged: () => void;
  onPreviewDraft: (cms?: CmsConfig, design?: DesignSystemConfig) => void;
  onLogout: () => void;
  onBackToSite: () => void;
}

interface PulseData {
  pendingOrders: number;
  preparingOrders: number;
  readyOrders: number;
  unreadNotifications: number;
  lowStockCount: number;
  pendingReviews: number;
  cmsVersion: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  token,
  adminUser,
  permissions,
  categories,
  products,
  settings,
  onSettingsUpdated,
  onCatalogChanged,
  onPreviewDraft,
  onLogout,
  onBackToSite,
}) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    overview: true,
    operations: true,
    menu: false,
    customers: false,
    marketing: false,
    cms: true,
    design: true,
    finance: false,
    settings: false,
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [adminDark, setAdminDark] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Live data states
  const [range, setRange] = useState('30d');
  const [customDates, setCustomDates] = useState<{ from?: string; to?: string }>({});
  const [analytics, setAnalytics] = useState<AdminAnalyticsPayload | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [customers, setCustomers] = useState<(UserProfile & { orderCount: number; totalSpent: number })[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<BannerPromo[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>({
    newOrders: true,
    cancelledOrders: true,
    newReservations: true,
    lowInventory: true,
    reviews: true,
    refunds: true,
  });
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [staff, setStaff] = useState<AdminUserProfile[]>([]);
  const [rolePermissions, setRolePermissions] = useState<Record<AdminRole, AdminPermission[]>>({} as Record<AdminRole, AdminPermission[]>);
  const [allPermissions, setAllPermissions] = useState<AdminPermission[]>([]);
  const [pulse, setPulse] = useState<PulseData>({
    pendingOrders: 0,
    preparingOrders: 0,
    readyOrders: 0,
    unreadNotifications: 0,
    lowStockCount: 0,
    pendingReviews: 0,
    cmsVersion: 'v1',
  });

  // CMS & Design drafts
  const [cmsDraft, setCmsDraft] = useState<CmsConfig | null>(null);
  const [designDraft, setDesignDraft] = useState<DesignSystemConfig | null>(null);
  const [versions, setVersions] = useState<CmsVersionSnapshot[]>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const can = useCallback(
    (perm: AdminPermission) =>
      adminUser?.role === 'super_admin' || permissions.includes(perm) || permissions.length === 0,
    [adminUser?.role, permissions]
  );

  const loadAll = useCallback(
    async (r = range, from?: string, to?: string) => {
      const safe = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => {
        try {
          return await fn();
        } catch {
          return fallback;
        }
      };

      const q = new URLSearchParams({ range: r });
      if (from) q.set('from', from);
      if (to) q.set('to', to);

      const [
        analyticsRes,
        ordersRes,
        resData,
        custRes,
        mktRes,
        cmpRes,
        revRes,
        invRes,
        expRes,
        widRes,
        ntfRes,
        logRes,
        cmsRes,
        staffRes,
        pulseRes,
      ] = await Promise.all([
        safe(() => apiRequest<AdminAnalyticsPayload>(`/api/admin/analytics?${q.toString()}`, { token }), null),
        safe(() => apiRequest<Order[]>('/api/admin/orders', { token }), []),
        safe(() => apiRequest<{ reservations: Reservation[]; tables: DiningTable[] }>('/api/admin/reservations', { token }), { reservations: [], tables: [] }),
        safe(() => apiRequest<(UserProfile & { orderCount: number; totalSpent: number })[]>('/api/admin/customers', { token }), []),
        safe(() => apiRequest<{ coupons: Coupon[]; banners: BannerPromo[] }>('/api/admin/marketing', { token }), { coupons: [], banners: [] }),
        safe(() => apiRequest<{ campaigns: Campaign[]; subscribers: NewsletterSubscriber[] }>('/api/admin/campaigns', { token }), { campaigns: [], subscribers: [] }),
        safe(() => apiRequest<CustomerReview[]>('/api/admin/reviews', { token }), []),
        safe(() => apiRequest<{ ingredients: IngredientItem[]; purchases: PurchaseRecord[] }>('/api/admin/inventory', { token }), { ingredients: [], purchases: [] }),
        safe(() => apiRequest<ExpenseRecord[]>('/api/admin/expenses', { token }), []),
        safe(() => apiRequest<DashboardWidgetConfig[]>('/api/admin/dashboard-layout', { token }), []),
        safe(() => apiRequest<{ notifications: AdminNotification[]; prefs: NotificationPrefs }>('/api/admin/notifications', { token }), { notifications: [], prefs: notifPrefs }),
        safe(() => apiRequest<AuditLogEntry[]>('/api/admin/audit-logs', { token }), []),
        safe(() => apiRequest<{ cmsDraft: CmsConfig; designDraft: DesignSystemConfig; versions: CmsVersionSnapshot[] }>('/api/admin/cms', { token }), null),
        safe(() => apiRequest<{ staff: AdminUserProfile[]; rolePermissions: Record<AdminRole, AdminPermission[]>; allPermissions: AdminPermission[] }>('/api/admin/staff', { token }), { staff: [], rolePermissions: {} as Record<AdminRole, AdminPermission[]>, allPermissions: [] }),
        safe(() => apiRequest<PulseData>('/api/admin/pulse', { token }), pulse),
      ]);

      if (analyticsRes) setAnalytics(analyticsRes);
      setOrders(ordersRes);
      setReservations(resData.reservations);
      setTables(resData.tables);
      setCustomers(custRes);
      setCoupons(mktRes.coupons);
      setBanners(mktRes.banners);
      setCampaigns(cmpRes.campaigns);
      setSubscribers(cmpRes.subscribers);
      setReviews(revRes);
      setIngredients(invRes.ingredients);
      setPurchases(invRes.purchases);
      setExpenses(expRes);
      if (widRes.length) setWidgets(widRes);
      setNotifications(ntfRes.notifications);
      if (ntfRes.prefs) setNotifPrefs(ntfRes.prefs);
      setAuditLogs(logRes);
      if (cmsRes) {
        setCmsDraft(cmsRes.cmsDraft);
        setDesignDraft(cmsRes.designDraft);
        setVersions(cmsRes.versions || []);
      }
      setStaff(staffRes.staff);
      setRolePermissions(staffRes.rolePermissions);
      setAllPermissions(staffRes.allPermissions);
      setPulse(pulseRes);
    },
    [token, range]
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Real-time operations polling every 10s using Bearer auth header
  useEffect(() => {
    const t = window.setInterval(() => {
      apiRequest<PulseData>('/api/admin/pulse', { token })
        .then(setPulse)
        .catch(() => {});
    }, 10_000);
    return () => window.clearInterval(t);
  }, [token]);

  const handleRefresh = () => {
    loadAll(range, customDates.from, customDates.to);
    onCatalogChanged();
  };

  const handleExport = async (kind: 'orders' | 'analytics' | 'expenses' | 'backup') => {
    const pathMap = {
      orders: '/api/admin/export/orders.csv',
      analytics: `/api/admin/export/analytics.csv?range=${range}`,
      expenses: '/api/admin/export/expenses.csv',
      backup: '/api/admin/backup',
    };
    const fileMap = {
      orders: 'suyan-orders.csv',
      analytics: `suyan-analytics-${range}.csv`,
      expenses: 'suyan-expenses.csv',
      backup: 'suyan-backup.json',
    };
    try {
      const res = await fetch(pathMap[kind], { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Export failed or permission denied.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileMap[kind];
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${fileMap[kind]}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const saveWidgets = async (next: DashboardWidgetConfig[]) => {
    setWidgets(next);
    await apiRequest('/api/admin/dashboard-layout', {
      method: 'PUT',
      token,
      body: JSON.stringify(next),
    });
  };

  const saveCmsDraft = async () => {
    if (!cmsDraft) return;
    await apiRequest('/api/admin/cms/draft', {
      method: 'PUT',
      token,
      body: JSON.stringify(cmsDraft),
    });
    showToast('CMS draft saved safely');
  };

  const publishCms = async (note?: string) => {
    if (!cmsDraft) return;
    const res = await apiRequest<{ cmsVersion: string; versions: CmsVersionSnapshot[] }>('/api/admin/cms/publish', {
      method: 'POST',
      token,
      body: JSON.stringify({ cmsDraft, note }),
    });
    setVersions(res.versions);
    setPulse((p) => ({ ...p, cmsVersion: res.cmsVersion }));
    onCatalogChanged();
    showToast(`Published CMS ${res.cmsVersion} live`);
  };

  const saveDesignDraft = async () => {
    if (!designDraft) return;
    await apiRequest('/api/admin/design/draft', {
      method: 'PUT',
      token,
      body: JSON.stringify(designDraft),
    });
    showToast('Theme draft saved');
  };

  const publishDesign = async (note?: string) => {
    if (!designDraft) return;
    const res = await apiRequest<{ cmsVersion: string; versions: CmsVersionSnapshot[] }>('/api/admin/design/publish', {
      method: 'POST',
      token,
      body: JSON.stringify({ designDraft, note }),
    });
    setVersions(res.versions);
    setPulse((p) => ({ ...p, cmsVersion: res.cmsVersion }));
    onCatalogChanged();
    showToast(`Published Design ${res.cmsVersion} to storefront`);
  };

  const restoreVersion = async (id: string) => {
    const res = await apiRequest<{ cmsDraft: CmsConfig; designDraft: DesignSystemConfig }>(`/api/admin/cms/versions/${id}/restore`, {
      method: 'POST',
      token,
    });
    if (res.cmsDraft) setCmsDraft(res.cmsDraft);
    if (res.designDraft) setDesignDraft(res.designDraft);
    showToast('Snapshot restored to draft');
  };

  const resetTheme = async (scope: 'morning' | 'afternoon' | 'evening' | 'night' | 'all') => {
    const res = await apiRequest<{ designDraft: DesignSystemConfig }>('/api/admin/design/reset', {
      method: 'POST',
      token,
      body: JSON.stringify({ theme: scope }),
    });
    setDesignDraft(res.designDraft);
    showToast(`Reset ${scope} theme in draft`);
  };

  const markAllRead = async () => {
    await apiRequest('/api/admin/notifications/read-all', { method: 'POST', token });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setPulse((p) => ({ ...p, unreadNotifications: 0 }));
  };

  const activeMeta = useMemo(
    () => FLAT_ADMIN_ITEMS.find((i) => i.id === activeTab) || FLAT_ADMIN_ITEMS[0],
    [activeTab]
  );

  const visibleGroups = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    return ADMIN_NAV_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((it) => {
        if (!can(it.permission)) return false;
        if (!q) return true;
        return it.label.toLowerCase().includes(q) || g.title.toLowerCase().includes(q);
      }),
    })).filter((g) => g.items.length > 0);
  }, [can, navSearch]);

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
        <div>
          <p className="text-sm font-bold tracking-tight">{settings.name} Studio</p>
          <p className="text-[10px] uppercase tracking-wider text-neutral-500">
            {adminUser?.role?.replace(/_/g, ' ') || 'Super Admin'} · {pulse.cmsVersion}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1 text-neutral-500"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Filter modules..."
            className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:border-teal-500 dark:border-neutral-800 dark:bg-neutral-900"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-2">
        {visibleGroups.map((group) => {
          const isOpen = navSearch.trim().length > 0 || expandedGroups[group.id];
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() =>
                  setExpandedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                }
                className="flex w-full items-center justify-between rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
              >
                <span>{group.title}</span>
                {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              </button>
              {isOpen && (
                <div className="mt-0.5 space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    const badge = item.badgeKey ? pulse[item.badgeKey] : 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-neutral-900 text-white dark:bg-teal-600 dark:text-white'
                            : 'text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800/80'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {badge > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold ${
                              active ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-neutral-200 p-3 space-y-1 dark:border-neutral-800">
        <button
          type="button"
          onClick={onBackToSite}
          className="flex w-full items-center gap-2 rounded-full px-3.5 py-2 text-xs text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> View Live Storefront
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-full px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className={adminDark ? 'dark' : ''}>
      <div className="flex min-h-screen bg-[#f4f5f6] text-[#14171a] dark:bg-[#0c1013] dark:text-[#edf0f2]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#12171b]">
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden bg-black/45" onClick={() => setMobileNavOpen(false)}>
            <aside
              className="w-72 bg-white dark:bg-[#12171b] h-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/95 px-4 sm:px-6 backdrop-blur-md dark:border-neutral-800 dark:bg-[#12171b]/95">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden rounded-full border border-neutral-200 p-2 dark:border-neutral-700"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="truncate">
                <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                  {activeMeta.groupTitle}
                </p>
                <h1 className="text-sm font-semibold truncate">{activeMeta.label}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {pulse.pendingOrders > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('kitchen')}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-[11px] font-semibold text-amber-800 cursor-pointer dark:bg-amber-900/40 dark:text-amber-300"
                >
                  {pulse.pendingOrders} Incoming Order{pulse.pendingOrders === 1 ? '' : 's'}
                </button>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800 cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {pulse.unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
                      {pulse.unreadNotifications}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-[22px] border border-neutral-200 bg-white p-4 shadow-2xl dark:border-neutral-800 dark:bg-[#161c20] z-50">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold">Notifications</span>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] text-teal-600 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {notifications.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (n.linkTab) setActiveTab(n.linkTab);
                            setNotifOpen(false);
                          }}
                          className={`block w-full rounded-[14px] p-2.5 text-left text-xs cursor-pointer ${
                            n.read ? 'bg-neutral-50 dark:bg-neutral-900/40' : 'bg-teal-50/70 dark:bg-teal-950/40'
                          }`}
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="mt-0.5 text-[11px] text-neutral-500">{n.message}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAdminDark((d) => !d)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800 cursor-pointer"
                aria-label="Toggle workspace theme"
              >
                {adminDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-5 sm:p-8 max-w-[1600px] w-full mx-auto">
            {activeTab === 'dashboard' && (
              <OverviewView
                analytics={analytics}
                orders={orders}
                ingredients={ingredients}
                reviews={reviews}
                widgets={widgets}
                settings={settings}
                adminDark={adminDark}
                onSaveWidgets={saveWidgets}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                analytics={analytics}
                settings={settings}
                range={range}
                onChangeRange={(r, f, t) => {
                  setRange(r);
                  setCustomDates({ from: f, to: t });
                  loadAll(r, f, t);
                }}
                adminDark={adminDark}
                onExportCsv={(type) => handleExport(type)}
              />
            )}

            {['live_orders', 'all_orders', 'order_history', 'kitchen', 'delivery', 'tables', 'reservations'].includes(activeTab) && (
              <OperationsView
                tab={activeTab}
                token={token}
                orders={orders}
                reservations={reservations}
                tables={tables}
                settings={settings}
                onRefresh={handleRefresh}
                onExportOrders={() => handleExport('orders')}
                onNotify={showToast}
              />
            )}

            {['products', 'add_dish', 'categories', 'ingredients', 'variations', 'addons', 'inventory', 'availability', 'featured_dishes'].includes(activeTab) && (
              <MenuInventoryView
                tab={activeTab}
                token={token}
                products={products}
                categories={categories}
                ingredients={ingredients}
                purchases={purchases}
                settings={settings}
                onRefresh={handleRefresh}
                onNotify={showToast}
              />
            )}

            {['customers', 'customer_segments', 'reviews', 'promotions', 'coupons', 'campaigns', 'loyalty', 'newsletter'].includes(activeTab) && (
              <CustomersMarketingView
                tab={activeTab}
                token={token}
                customers={customers}
                reviews={reviews}
                coupons={coupons}
                banners={banners}
                campaigns={campaigns}
                subscribers={subscribers}
                settings={settings}
                onRefresh={handleRefresh}
                onNotify={showToast}
              />
            )}

            {activeTab.startsWith('cms_') && cmsDraft && designDraft && (
              <CmsBuilderView
                tab={activeTab}
                token={token}
                cmsDraft={cmsDraft}
                designDraft={designDraft}
                versions={versions}
                cmsVersion={pulse.cmsVersion}
                onChangeCmsDraft={setCmsDraft}
                onSaveCmsDraft={saveCmsDraft}
                onPublishCms={publishCms}
                onRestoreVersion={restoreVersion}
                onPreviewDraft={(c, d) => onPreviewDraft(c, d)}
                onNotify={showToast}
              />
            )}

            {activeTab.startsWith('design_') && cmsDraft && designDraft && (
              <DesignThemeView
                tab={activeTab}
                cmsDraft={cmsDraft}
                designDraft={designDraft}
                onChangeDesignDraft={setDesignDraft}
                onSaveDesignDraft={saveDesignDraft}
                onPublishDesign={publishDesign}
                onResetTheme={resetTheme}
                onPreviewDraft={(c, d) => onPreviewDraft(c, d)}
              />
            )}

            {(activeTab.startsWith('finance_') ||
              activeTab.startsWith('settings_') ||
              activeTab === 'reports' ||
              activeTab === 'activity_logs') && (
              <FinanceSettingsView
                tab={activeTab}
                token={token}
                analytics={analytics}
                expenses={expenses}
                orders={orders}
                settings={settings}
                staff={staff}
                rolePermissions={rolePermissions}
                allPermissions={allPermissions}
                notificationPrefs={notifPrefs}
                auditLogs={auditLogs}
                onSettingsUpdated={onSettingsUpdated}
                onRefresh={handleRefresh}
                onExport={handleExport}
                onNotify={showToast}
              />
            )}
          </main>
        </div>

        {toast && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-5 py-2.5 text-xs font-medium text-white shadow-xl dark:bg-teal-600">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
};
