import type { Express, Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getStore, saveStore } from './store.ts';
import { DEFAULT_DESIGN_SYSTEM, DEFAULT_ROLE_PERMISSIONS, ALL_PERMISSIONS } from './defaults.ts';
import type {
  AdminAnalyticsPayload,
  AdminNotification,
  AdminPermission,
  AdminRole,
  AuditLogEntry,
  CmsConfig,
  DesignSystemConfig,
  IngredientItem,
} from '../src/types.ts';

interface EnterpriseDeps {
  requireAdmin: (req: Request, res: Response, next: NextFunction) => void;
  hashPassword: (password: string) => string;
  escapeCsvCell: (val: string | number | undefined) => string;
}

function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

export function getPermissionsForRole(role: AdminRole = 'super_admin'): AdminPermission[] {
  const store = getStore();
  const matrix = store.rolePermissions || DEFAULT_ROLE_PERMISSIONS;
  return matrix[role] || DEFAULT_ROLE_PERMISSIONS.super_admin;
}

export function hasPermission(req: Request, perm: AdminPermission): boolean {
  const role = (req.auth?.adminRole as AdminRole | undefined) || 'super_admin';
  if (role === 'super_admin') return true;
  return getPermissionsForRole(role).includes(perm);
}

export function pushAuditLog(
  req: Request | null,
  action: string,
  resource: string,
  detail: string
) {
  const store = getStore();
  if (!store.auditLogs) store.auditLogs = [];
  const entry: AuditLogEntry = {
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    actorEmail: req?.auth?.email || 'system@suyandining.com',
    actorRole: (req?.auth?.adminRole as string | undefined) || 'super_admin',
    action,
    resource,
    detail: detail.slice(0, 260),
    createdAt: new Date().toISOString(),
  };
  store.auditLogs.unshift(entry);
  if (store.auditLogs.length > 300) {
    store.auditLogs = store.auditLogs.slice(0, 300);
  }
}

export function pushNotification(
  type: AdminNotification['type'],
  title: string,
  message: string,
  linkTab?: string
) {
  const store = getStore();
  if (!store.notifications) store.notifications = [];
  const prefs = store.notificationPrefs;
  if (prefs) {
    if (type === 'order' && !prefs.newOrders) return;
    if (type === 'reservation' && !prefs.newReservations) return;
    if (type === 'inventory' && !prefs.lowInventory) return;
    if (type === 'review' && !prefs.reviews) return;
    if (type === 'refund' && !prefs.refunds) return;
  }
  store.notifications.unshift({
    id: `ntf-${crypto.randomUUID().slice(0, 8)}`,
    type,
    title: title.slice(0, 120),
    message: message.slice(0, 240),
    read: false,
    createdAt: new Date().toISOString(),
    linkTab,
  });
  if (store.notifications.length > 100) {
    store.notifications = store.notifications.slice(0, 100);
  }
}

function syncIngredientAvailability(ingredient: IngredientItem) {
  const store = getStore();
  if (!store.settings.autoStockAvailability) return;
  const allIngredients = store.ingredients || [];

  for (const pid of ingredient.linkedProductIds) {
    const product = store.products.find((p) => p.id === pid);
    if (!product) continue;
    const related = allIngredients.filter((ing) => ing.linkedProductIds.includes(pid));
    const anyDepleted = related.some((ing) => ing.stockQty <= 0);
    if (anyDepleted && product.available) {
      product.available = false;
      pushNotification(
        'inventory',
        `Dish paused: ${product.name}`,
        `Automatically marked unavailable because ${ingredient.name} is out of stock.`,
        'menu'
      );
    } else if (!anyDepleted && !product.available && ingredient.stockQty > 0) {
      product.available = true;
    }
  }
}

function parseRangeDates(range: string, fromParam?: string, toParam?: string): { from: Date; to: Date } {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (range === 'custom' && fromParam && toParam) {
    const f = new Date(fromParam);
    const t = new Date(toParam);
    if (!Number.isNaN(f.getTime()) && !Number.isNaN(t.getTime())) {
      f.setHours(0, 0, 0, 0);
      t.setHours(23, 59, 59, 999);
      return { from: f, to: t };
    }
  }

  switch (range) {
    case 'today':
      return { from: start, to: end };
    case 'yesterday': {
      start.setDate(start.getDate() - 1);
      const yEnd = new Date(start);
      yEnd.setHours(23, 59, 59, 999);
      return { from: start, to: yEnd };
    }
    case '7d':
      start.setDate(start.getDate() - 6);
      return { from: start, to: end };
    case '90d':
      start.setDate(start.getDate() - 89);
      return { from: start, to: end };
    case 'year':
      start.setMonth(0, 1);
      return { from: start, to: end };
    case '30d':
    default:
      start.setDate(start.getDate() - 29);
      return { from: start, to: end };
  }
}

function buildAnalytics(range: string, fromParam?: string, toParam?: string): AdminAnalyticsPayload {
  const store = getStore();
  const { from, to } = parseRangeDates(range, fromParam, toParam);
  const fromMs = from.getTime();
  const toMs = to.getTime();

  const ordersInRange = store.orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= fromMs && t <= toMs;
  });

  const validOrders = ordersInRange.filter((o) => o.status !== 'cancelled');
  const cancelledOrders = ordersInRange.filter((o) => o.status === 'cancelled');
  const refundedOrders = ordersInRange.filter((o) => o.paymentStatus === 'refunded');

  const grossRevenue = Number(validOrders.reduce((s, o) => s + o.subtotal + o.deliveryFee + o.tax, 0).toFixed(2));
  const discounts = Number(validOrders.reduce((s, o) => s + o.discount, 0).toFixed(2));
  const refunds = Number(refundedOrders.reduce((s, o) => s + o.total, 0).toFixed(2));
  const taxes = Number(validOrders.reduce((s, o) => s + o.tax, 0).toFixed(2));
  const deliveryRevenue = Number(validOrders.reduce((s, o) => s + o.deliveryFee, 0).toFixed(2));
  const netRevenue = Number(Math.max(0, validOrders.reduce((s, o) => s + o.total, 0) - refunds).toFixed(2));

  const expensesInRange = (store.expenses || []).filter((e) => {
    const t = new Date(e.date).getTime();
    return t >= fromMs && t <= toMs;
  });
  const totalExpenses = Number(expensesInRange.reduce((s, e) => s + e.amount, 0).toFixed(2));

  // Real COGS from product costPrice
  let estimatedCogs = 0;
  let allHaveCost = validOrders.length > 0;
  for (const o of validOrders) {
    for (const item of o.items) {
      const prod = store.products.find((p) => p.id === item.productId);
      if (prod && typeof prod.costPrice === 'number') {
        estimatedCogs += prod.costPrice * item.quantity;
      } else {
        allHaveCost = false;
      }
    }
  }
  estimatedCogs = Number(estimatedCogs.toFixed(2));
  const estimatedProfit = Number((netRevenue - totalExpenses - estimatedCogs).toFixed(2));

  // Revenue daily series
  const dayBuckets = new Map<string, { revenue: number; expenses: number; orders: number }>();
  for (const o of validOrders) {
    const key = o.createdAt.slice(0, 10);
    const cur = dayBuckets.get(key) || { revenue: 0, expenses: 0, orders: 0 };
    cur.revenue += o.total;
    cur.orders += 1;
    dayBuckets.set(key, cur);
  }
  for (const e of expensesInRange) {
    const key = e.date.slice(0, 10);
    const cur = dayBuckets.get(key) || { revenue: 0, expenses: 0, orders: 0 };
    cur.expenses += e.amount;
    dayBuckets.set(key, cur);
  }
  const revenueSeries = [...dayBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, val]) => ({
      date: date.slice(5),
      revenue: Number(val.revenue.toFixed(2)),
      expenses: Number(val.expenses.toFixed(2)),
      profit: Number((val.revenue - val.expenses).toFixed(2)),
      orders: val.orders,
    }));

  // Monthly series
  const monthBuckets = new Map<string, { revenue: number; expenses: number; orders: number }>();
  for (const o of store.orders.filter((x) => x.status !== 'cancelled')) {
    const m = o.createdAt.slice(0, 7);
    const cur = monthBuckets.get(m) || { revenue: 0, expenses: 0, orders: 0 };
    cur.revenue += o.total;
    cur.orders += 1;
    monthBuckets.set(m, cur);
  }
  for (const e of store.expenses || []) {
    const m = e.date.slice(0, 7);
    const cur = monthBuckets.get(m) || { revenue: 0, expenses: 0, orders: 0 };
    cur.expenses += e.amount;
    monthBuckets.set(m, cur);
  }
  const monthlySeries = [...monthBuckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({
      month,
      revenue: Number(v.revenue.toFixed(2)),
      expenses: Number(v.expenses.toFixed(2)),
      orders: v.orders,
    }));

  // Payment breakdown
  const payMap = new Map<string, { amount: number; count: number }>();
  for (const o of validOrders) {
    const label =
      o.paymentMethod === 'apple_pay'
        ? 'Apple Pay'
        : o.paymentMethod === 'pay_at_pickup'
        ? 'Pay at Pickup'
        : 'Card';
    const cur = payMap.get(label) || { amount: 0, count: 0 };
    cur.amount += o.total;
    cur.count += 1;
    payMap.set(label, cur);
  }
  const paymentBreakdown = [...payMap.entries()].map(([method, v]) => ({
    method,
    amount: Number(v.amount.toFixed(2)),
    count: v.count,
  }));

  // Order status breakdown
  const statusMap = new Map<string, number>();
  for (const o of ordersInRange) {
    statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1);
  }
  const orderStatusBreakdown = [...statusMap.entries()].map(([status, count]) => ({ status, count }));

  // Fulfillment breakdown
  const fulfillMap = new Map<string, { count: number; revenue: number }>();
  for (const o of validOrders) {
    const label = o.fulfillmentType === 'delivery' ? 'Delivery' : 'Pickup';
    const cur = fulfillMap.get(label) || { count: 0, revenue: 0 };
    cur.count += 1;
    cur.revenue += o.total;
    fulfillMap.set(label, cur);
  }
  const fulfillmentBreakdown = [...fulfillMap.entries()].map(([type, v]) => ({
    type,
    count: v.count,
    revenue: Number(v.revenue.toFixed(2)),
  }));

  // Peak hours & weekdays
  const hourMap = new Map<number, { orders: number; revenue: number }>();
  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekdayMap = new Map<string, { orders: number; revenue: number }>(
    weekdayNames.map((d) => [d, { orders: 0, revenue: 0 }])
  );
  for (const o of validOrders) {
    const dt = new Date(o.createdAt);
    const hr = dt.getHours();
    const curH = hourMap.get(hr) || { orders: 0, revenue: 0 };
    curH.orders += 1;
    curH.revenue += o.total;
    hourMap.set(hr, curH);

    const wd = weekdayNames[dt.getDay()];
    const curW = weekdayMap.get(wd)!;
    curW.orders += 1;
    curW.revenue += o.total;
  }
  const peakHours = [...hourMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([hr, v]) => ({
      hour: `${String(hr).padStart(2, '0')}:00`,
      orders: v.orders,
      revenue: Number(v.revenue.toFixed(2)),
    }));
  const weekdaySeries = weekdayNames.map((day) => ({
    day,
    orders: weekdayMap.get(day)?.orders || 0,
    revenue: Number((weekdayMap.get(day)?.revenue || 0).toFixed(2)),
  }));

  // Category & Product rankings + Popular pairs
  const catMap = new Map<string, { revenue: number; units: number }>();
  const prodMap = new Map<
    string,
    { id: string; name: string; chineseName: string; units: number; revenue: number; cost: number; hasCost: boolean }
  >();
  const pairMap = new Map<string, number>();

  for (const o of validOrders) {
    const uniqueNames = [...new Set(o.items.map((i) => i.name))].sort();
    for (let i = 0; i < uniqueNames.length; i++) {
      for (let j = i + 1; j < uniqueNames.length; j++) {
        const key = `${uniqueNames[i]} + ${uniqueNames[j]}`;
        pairMap.set(key, (pairMap.get(key) || 0) + 1);
      }
    }

    for (const item of o.items) {
      const prod = store.products.find((p) => p.id === item.productId);
      const cat = store.categories.find((c) => c.id === prod?.categoryId);
      const catName = cat ? cat.name : 'Other';
      const cCur = catMap.get(catName) || { revenue: 0, units: 0 };
      cCur.revenue += item.price * item.quantity;
      cCur.units += item.quantity;
      catMap.set(catName, cCur);

      const pCur = prodMap.get(item.productId) || {
        id: item.productId,
        name: item.name,
        chineseName: prod?.chineseName || '',
        units: 0,
        revenue: 0,
        cost: 0,
        hasCost: typeof prod?.costPrice === 'number',
      };
      pCur.units += item.quantity;
      pCur.revenue += item.price * item.quantity;
      if (typeof prod?.costPrice === 'number') {
        pCur.cost += prod.costPrice * item.quantity;
      }
      prodMap.set(item.productId, pCur);
    }
  }

  const categoryPerformance = [...catMap.entries()]
    .map(([category, v]) => ({ category, revenue: Number(v.revenue.toFixed(2)), units: v.units }))
    .sort((a, b) => b.revenue - a.revenue);

  const productRanking = [...prodMap.values()]
    .map((p) => ({
      id: p.id,
      name: p.name,
      chineseName: p.chineseName,
      units: p.units,
      revenue: Number(p.revenue.toFixed(2)),
      cost: Number(p.cost.toFixed(2)),
      marginPct: p.hasCost && p.revenue > 0 ? Number((((p.revenue - p.cost) / p.revenue) * 100).toFixed(1)) : null,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const popularCombos = [...pairMap.entries()]
    .map(([pair, count]) => ({ pair, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Customer analytics
  const custOrdersByEmail = new Map<string, { name: string; email: string; id: string; orders: number; spent: number }>();
  for (const u of store.users) {
    custOrdersByEmail.set(u.email.toLowerCase(), { id: u.id, name: u.name, email: u.email, orders: 0, spent: 0 });
  }
  for (const o of store.orders.filter((x) => x.status !== 'cancelled')) {
    const key = o.customerEmail.toLowerCase();
    const cur = custOrdersByEmail.get(key) || {
      id: o.userId || key,
      name: o.customerName,
      email: o.customerEmail,
      orders: 0,
      spent: 0,
    };
    cur.orders += 1;
    cur.spent += o.total;
    custOrdersByEmail.set(key, cur);
  }
  const allCustomers = [...custOrdersByEmail.values()];
  const totalCustomers = allCustomers.length;
  const returningCustomers = allCustomers.filter((c) => c.orders > 1).length;
  const newCustomers = allCustomers.filter((c) => c.orders <= 1).length;
  const repeatRatePct = totalCustomers > 0 ? Number(((returningCustomers / totalCustomers) * 100).toFixed(1)) : 0;
  const avgCustomerSpend =
    totalCustomers > 0 ? Number((allCustomers.reduce((s, c) => s + c.spent, 0) / totalCustomers).toFixed(2)) : 0;

  const topCustomers = allCustomers
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 8)
    .map((c) => ({
      ...c,
      spent: Number(c.spent.toFixed(2)),
      segment: c.spent >= 250 ? 'VIP' : c.orders > 1 ? 'Returning' : 'New',
    }));

  // Expense breakdown
  const expMap = new Map<string, number>();
  for (const e of expensesInRange) {
    expMap.set(e.category, (expMap.get(e.category) || 0) + e.amount);
  }
  const expenseBreakdown = [...expMap.entries()]
    .map(([category, amount]) => ({ category, amount: Number(amount.toFixed(2)) }))
    .sort((a, b) => b.amount - a.amount);

  // Operational metrics
  const totalSeats = store.tables.reduce((s, t) => s + t.capacity, 0) || 1;
  const busySeats = store.tables.filter((t) => t.status !== 'available').reduce((s, t) => s + t.capacity, 0);
  const tableUtilizationPct = Number(((busySeats / totalSeats) * 100).toFixed(1));
  const reservedGuests = store.reservations
    .filter((r) => r.status === 'confirmed' || r.status === 'seated')
    .reduce((s, r) => s + r.guests, 0);
  const reservationOccupancyPct = Number(Math.min(100, (reservedGuests / totalSeats) * 100).toFixed(1));
  const cancellationRatePct =
    ordersInRange.length > 0 ? Number(((cancelledOrders.length / ordersInRange.length) * 100).toFixed(1)) : 0;

  const prepMins: number[] = [];
  for (const o of validOrders) {
    for (const item of o.items) {
      const p = store.products.find((pr) => pr.id === item.productId);
      if (p) prepMins.push(p.prepMinutes);
    }
  }
  const avgPrepMinutes =
    prepMins.length > 0 ? Number((prepMins.reduce((s, m) => s + m, 0) / prepMins.length).toFixed(0)) : 16;

  return {
    range,
    fromDate: from.toISOString().slice(0, 10),
    toDate: to.toISOString().slice(0, 10),
    summary: {
      grossRevenue,
      netRevenue,
      discounts,
      refunds,
      taxes,
      deliveryRevenue,
      expenses: totalExpenses,
      estimatedCogs,
      estimatedProfit,
      hasCompleteCostData: allHaveCost,
      totalOrders: ordersInRange.length,
      completedOrders: ordersInRange.filter((o) => o.status === 'completed').length,
      cancelledOrders: cancelledOrders.length,
      averageOrderValue:
        validOrders.length > 0
          ? Number((validOrders.reduce((s, o) => s + o.total, 0) / validOrders.length).toFixed(2))
          : 0,
      avgPrepMinutes,
      tableUtilizationPct,
      reservationOccupancyPct,
      cancellationRatePct,
      totalCustomers,
      newCustomers,
      returningCustomers,
      repeatRatePct,
      avgCustomerSpend,
    },
    revenueSeries,
    monthlySeries,
    paymentBreakdown,
    orderStatusBreakdown,
    fulfillmentBreakdown,
    peakHours,
    weekdaySeries,
    categoryPerformance,
    productRanking,
    popularCombos,
    topCustomers,
    expenseBreakdown,
  };
}

export function registerEnterpriseRoutes(app: Express, deps: EnterpriseDeps) {
  const { requireAdmin, hashPassword, escapeCsvCell } = deps;

  const requirePerm = (perm: AdminPermission) => (req: Request, res: Response, next: NextFunction) => {
    requireAdmin(req, res, () => {
      if (!hasPermission(req, perm)) {
        return res.status(403).json({ error: `Permission "${perm}" is required for this action.` });
      }
      next();
    });
  };

  // ===========================================================================
  // PUBLIC ENDPOINTS (Newsletter, Reviews, Real Campaign Event Tracking)
  // ===========================================================================
  app.post('/api/newsletter/subscribe', (req, res) => {
    const schema = z.object({
      email: z.string().trim().email().max(150),
      name: z.string().trim().max(100).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Please provide a valid email address.' });

    const store = getStore();
    if (!store.subscribers) store.subscribers = [];
    const emailLower = parsed.data.email.toLowerCase();
    const existing = store.subscribers.find((s) => s.email.toLowerCase() === emailLower);
    if (existing) {
      existing.active = true;
      if (parsed.data.name) existing.name = parsed.data.name;
      saveStore(store);
      return res.json({ subscribed: true, alreadyExists: true });
    }
    store.subscribers.unshift({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email: emailLower,
      name: parsed.data.name,
      segment: 'Courtyard Diners',
      active: true,
      subscribedAt: new Date().toISOString(),
    });
    saveStore(store);
    res.status(201).json({ subscribed: true });
  });

  app.post('/api/reviews', (req, res) => {
    const schema = z.object({
      productId: z.string().max(80).optional(),
      dishName: z.string().trim().min(2).max(120),
      customerName: z.string().trim().min(2).max(100),
      rating: z.number().int().min(1).max(5),
      comment: z.string().trim().min(4).max(500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid review details.' });

    const store = getStore();
    if (!store.reviews) store.reviews = [];
    const review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);
    pushNotification('review', `New review for ${review.dishName}`, `${review.customerName} rated ${review.rating}/5.`, 'reviews');
    saveStore(store);
    res.status(201).json(review);
  });

  app.post('/api/campaigns/:id/track', (req, res) => {
    const schema = z.object({ event: z.enum(['impression', 'click', 'conversion']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid tracking event.' });
    const store = getStore();
    const cmp = (store.campaigns || []).find((c) => c.id === req.params.id);
    if (!cmp) return res.status(404).json({ error: 'Campaign not found.' });
    if (parsed.data.event === 'impression') cmp.impressions += 1;
    if (parsed.data.event === 'click') cmp.clicks += 1;
    if (parsed.data.event === 'conversion') cmp.conversions += 1;
    saveStore(store);
    res.json({ ok: true });
  });

  // ===========================================================================
  // ADMIN PROFILE, PULSE, WIDGET LAYOUT & ANALYTICS
  // ===========================================================================
  app.get('/api/admin/me', requireAdmin, (req, res) => {
    const role = (req.auth?.adminRole as AdminRole | undefined) || 'super_admin';
    res.json({
      email: req.auth?.email,
      name: req.auth?.adminName || 'Super Admin',
      role,
      permissions: getPermissionsForRole(role),
    });
  });

  app.get('/api/admin/pulse', requireAdmin, (_req, res) => {
    const store = getStore();
    const pendingOrders = store.orders.filter((o) => o.status === 'pending').length;
    const preparingOrders = store.orders.filter((o) => o.status === 'preparing').length;
    const readyOrders = store.orders.filter((o) => o.status === 'ready').length;
    const unreadNotifications = (store.notifications || []).filter((n) => !n.read).length;
    const lowStockCount = (store.ingredients || []).filter((i) => i.stockQty <= i.minStock).length;
    const pendingReviews = (store.reviews || []).filter((r) => r.status === 'pending').length;
    res.json({
      pendingOrders,
      preparingOrders,
      readyOrders,
      unreadNotifications,
      lowStockCount,
      pendingReviews,
      cmsVersion: `v${store.cmsVersionCounter || 1}`,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/admin/analytics', requirePerm('analytics.view'), (req, res) => {
    const range = String(req.query.range || '30d');
    const from = typeof req.query.from === 'string' ? req.query.from : undefined;
    const to = typeof req.query.to === 'string' ? req.query.to : undefined;
    res.json(buildAnalytics(range, from, to));
  });

  app.get('/api/admin/dashboard-layout', requireAdmin, (_req, res) => {
    res.json(getStore().dashboardWidgets || []);
  });

  app.put('/api/admin/dashboard-layout', requireAdmin, (req, res) => {
    const schema = z.array(
      z.object({
        id: z.string(),
        title: z.string().max(80),
        size: z.enum(['sm', 'md', 'lg', 'full']),
        visible: z.boolean(),
        order: z.number().int(),
      })
    );
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid widget layout.' });
    const store = getStore();
    store.dashboardWidgets = parsed.data as typeof store.dashboardWidgets;
    saveStore(store);
    res.json(store.dashboardWidgets);
  });

  // ===========================================================================
  // CATEGORIES & TABLES CRUD
  // ===========================================================================
  app.post('/api/admin/categories', requirePerm('menu.manage'), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      chineseName: z.string().trim().max(24).default(''),
      description: z.string().trim().max(240).default(''),
      sortOrder: z.number().int().min(1).max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid category details.' });
    const store = getStore();
    const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const cat = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      name: parsed.data.name,
      chineseName: parsed.data.chineseName,
      slug,
      description: parsed.data.description,
      sortOrder: parsed.data.sortOrder ?? store.categories.length + 1,
    };
    store.categories.push(cat);
    pushAuditLog(req, 'CREATE', 'Category', `Created category "${cat.name}"`);
    saveStore(store);
    res.status(201).json(cat);
  });

  app.put('/api/admin/categories/:id', requirePerm('menu.manage'), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      chineseName: z.string().trim().max(24),
      description: z.string().trim().max(240),
      sortOrder: z.number().int().min(1).max(200),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid category update.' });
    const store = getStore();
    const cat = store.categories.find((c) => c.id === req.params.id);
    if (!cat) return res.status(404).json({ error: 'Category not found.' });
    Object.assign(cat, parsed.data);
    pushAuditLog(req, 'UPDATE', 'Category', `Updated category "${cat.name}"`);
    saveStore(store);
    res.json(cat);
  });

  app.delete('/api/admin/categories/:id', requirePerm('menu.manage'), (req, res) => {
    const store = getStore();
    const inUse = store.products.some((p) => p.categoryId === req.params.id);
    if (inUse) return res.status(409).json({ error: 'Cannot delete a category that still contains dishes.' });
    store.categories = store.categories.filter((c) => c.id !== req.params.id);
    pushAuditLog(req, 'DELETE', 'Category', `Deleted category ${req.params.id}`);
    saveStore(store);
    res.json({ deleted: true });
  });

  app.post('/api/admin/tables', requirePerm('tables.manage'), (req, res) => {
    const schema = z.object({
      number: z.string().trim().min(1).max(20),
      zone: z.enum(['Main Room', 'Bamboo Courtyard', 'Tea Counter', 'Private Salon']),
      capacity: z.number().int().min(1).max(24),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid table details.' });
    const store = getStore();
    const table = { id: `tbl-${crypto.randomUUID().slice(0, 6)}`, ...parsed.data, status: 'available' as const };
    store.tables.push(table);
    pushAuditLog(req, 'CREATE', 'Table', `Added table ${table.number} (${table.zone})`);
    saveStore(store);
    res.status(201).json(table);
  });

  app.delete('/api/admin/tables/:id', requirePerm('tables.manage'), (req, res) => {
    const store = getStore();
    store.tables = store.tables.filter((t) => t.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });

  // ===========================================================================
  // INVENTORY & PURCHASES (AUTO-AVAILABILITY)
  // ===========================================================================
  app.get('/api/admin/inventory', requirePerm('inventory.manage'), (_req, res) => {
    const store = getStore();
    res.json({
      ingredients: store.ingredients || [],
      purchases: store.purchases || [],
      autoStockAvailability: Boolean(store.settings.autoStockAvailability),
    });
  });

  app.post('/api/admin/inventory/ingredients', requirePerm('inventory.manage'), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      category: z.string().trim().min(2).max(60),
      unit: z.string().trim().min(1).max(16),
      stockQty: z.number().min(0).max(100000),
      minStock: z.number().min(0).max(100000),
      costPerUnit: z.number().min(0).max(10000),
      supplier: z.string().trim().max(100),
      linkedProductIds: z.array(z.string()).default([]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid ingredient details.' });
    const store = getStore();
    if (!store.ingredients) store.ingredients = [];
    const item: IngredientItem = {
      id: `ing-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      lastRestockedAt: new Date().toISOString(),
    };
    store.ingredients.unshift(item);
    syncIngredientAvailability(item);
    pushAuditLog(req, 'CREATE', 'Inventory', `Added ingredient "${item.name}"`);
    saveStore(store);
    res.status(201).json(item);
  });

  app.patch('/api/admin/inventory/ingredients/:id', requirePerm('inventory.manage'), (req, res) => {
    const schema = z.object({
      stockQty: z.number().min(0).max(100000).optional(),
      minStock: z.number().min(0).max(100000).optional(),
      costPerUnit: z.number().min(0).max(10000).optional(),
      supplier: z.string().trim().max(100).optional(),
      linkedProductIds: z.array(z.string()).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid stock adjustment.' });
    const store = getStore();
    const item = (store.ingredients || []).find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Ingredient not found.' });
    Object.assign(item, parsed.data);
    if (parsed.data.stockQty !== undefined) {
      item.lastRestockedAt = new Date().toISOString();
      if (item.stockQty <= item.minStock) {
        pushNotification(
          'inventory',
          `Low stock: ${item.name}`,
          `${item.stockQty} ${item.unit} left (threshold ${item.minStock} ${item.unit}).`,
          'inventory'
        );
      }
    }
    syncIngredientAvailability(item);
    pushAuditLog(req, 'UPDATE', 'Inventory', `Adjusted "${item.name}" to ${item.stockQty} ${item.unit}`);
    saveStore(store);
    res.json(item);
  });

  app.post('/api/admin/inventory/purchase', requirePerm('inventory.manage'), (req, res) => {
    const schema = z.object({
      ingredientId: z.string(),
      quantity: z.number().positive().max(10000),
      totalCost: z.number().nonnegative().max(100000),
      supplier: z.string().trim().min(1).max(100),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid purchase record.' });
    const store = getStore();
    const item = (store.ingredients || []).find((i) => i.id === parsed.data.ingredientId);
    if (!item) return res.status(404).json({ error: 'Ingredient not found.' });
    item.stockQty = Number((item.stockQty + parsed.data.quantity).toFixed(2));
    item.lastRestockedAt = new Date().toISOString();
    if (!store.purchases) store.purchases = [];
    const purchase = {
      id: `pur-${crypto.randomUUID().slice(0, 6)}`,
      ingredientId: item.id,
      ingredientName: item.name,
      quantity: parsed.data.quantity,
      totalCost: parsed.data.totalCost,
      supplier: parsed.data.supplier,
      recordedBy: req.auth?.email || 'admin',
      createdAt: new Date().toISOString(),
    };
    store.purchases.unshift(purchase);
    // Also record as an ingredient expense for true financial integrity
    if (parsed.data.totalCost > 0) {
      if (!store.expenses) store.expenses = [];
      store.expenses.unshift({
        id: `exp-${crypto.randomUUID().slice(0, 6)}`,
        title: `Restock: ${item.name} (+${parsed.data.quantity} ${item.unit})`,
        category: 'Ingredients',
        amount: parsed.data.totalCost,
        date: new Date().toISOString().slice(0, 10),
        vendor: parsed.data.supplier,
        recordedBy: req.auth?.email || 'admin',
        createdAt: new Date().toISOString(),
      });
    }
    syncIngredientAvailability(item);
    pushAuditLog(req, 'PURCHASE', 'Inventory', `Restocked ${item.name} (+${parsed.data.quantity} ${item.unit})`);
    saveStore(store);
    res.status(201).json({ ingredient: item, purchase });
  });

  app.delete('/api/admin/inventory/ingredients/:id', requirePerm('inventory.manage'), (req, res) => {
    const store = getStore();
    store.ingredients = (store.ingredients || []).filter((i) => i.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });

  // ===========================================================================
  // EXPENSES & FINANCIALS
  // ===========================================================================
  app.get('/api/admin/expenses', requirePerm('finance.manage'), (_req, res) => {
    res.json(getStore().expenses || []);
  });

  app.post('/api/admin/expenses', requirePerm('finance.manage'), (req, res) => {
    const schema = z.object({
      title: z.string().trim().min(2).max(120),
      category: z.enum([
        'Ingredients',
        'Payroll',
        'Rent & Utilities',
        'Tea & Wine',
        'Packaging',
        'Marketing',
        'Equipment',
        'Other',
      ]),
      amount: z.number().positive().max(1000000),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      vendor: z.string().trim().min(1).max(100),
      notes: z.string().trim().max(260).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid expense record.' });
    const store = getStore();
    if (!store.expenses) store.expenses = [];
    const exp = {
      id: `exp-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      recordedBy: req.auth?.email || 'admin',
      createdAt: new Date().toISOString(),
    };
    store.expenses.unshift(exp);
    pushAuditLog(req, 'CREATE', 'Expense', `Recorded $${exp.amount} for "${exp.title}"`);
    saveStore(store);
    res.status(201).json(exp);
  });

  app.delete('/api/admin/expenses/:id', requirePerm('finance.manage'), (req, res) => {
    const store = getStore();
    store.expenses = (store.expenses || []).filter((e) => e.id !== req.params.id);
    pushAuditLog(req, 'DELETE', 'Expense', `Deleted expense ${req.params.id}`);
    saveStore(store);
    res.json({ deleted: true });
  });

  // ===========================================================================
  // REVIEWS, CAMPAIGNS & NEWSLETTER
  // ===========================================================================
  app.get('/api/admin/reviews', requirePerm('customers.view'), (_req, res) => {
    res.json(getStore().reviews || []);
  });

  app.patch('/api/admin/reviews/:id', requirePerm('marketing.manage'), (req, res) => {
    const schema = z.object({ status: z.enum(['published', 'pending', 'hidden']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid review status.' });
    const store = getStore();
    const rev = (store.reviews || []).find((r) => r.id === req.params.id);
    if (!rev) return res.status(404).json({ error: 'Review not found.' });
    rev.status = parsed.data.status;
    pushAuditLog(req, 'MODERATE', 'Review', `Marked review ${rev.id} as ${rev.status}`);
    saveStore(store);
    res.json(rev);
  });

  app.delete('/api/admin/reviews/:id', requirePerm('marketing.manage'), (req, res) => {
    const store = getStore();
    store.reviews = (store.reviews || []).filter((r) => r.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });

  app.get('/api/admin/campaigns', requirePerm('marketing.manage'), (_req, res) => {
    const store = getStore();
    res.json({
      campaigns: store.campaigns || [],
      subscribers: store.subscribers || [],
    });
  });

  app.post('/api/admin/campaigns', requirePerm('marketing.manage'), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      channel: z.enum(['Homepage', 'Email', 'Newsletter', 'Social']),
      status: z.enum(['draft', 'active', 'paused', 'ended']).default('active'),
      couponCode: z.string().trim().max(24).optional(),
      audience: z.string().trim().max(100),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      budget: z.number().nonnegative().max(100000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid campaign details.' });
    const store = getStore();
    if (!store.campaigns) store.campaigns = [];
    const cmp = {
      id: `cmp-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      createdAt: new Date().toISOString(),
    };
    store.campaigns.unshift(cmp);
    pushAuditLog(req, 'CREATE', 'Campaign', `Created campaign "${cmp.name}"`);
    saveStore(store);
    res.status(201).json(cmp);
  });

  app.patch('/api/admin/campaigns/:id', requirePerm('marketing.manage'), (req, res) => {
    const schema = z.object({ status: z.enum(['draft', 'active', 'paused', 'ended']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid campaign status.' });
    const store = getStore();
    const cmp = (store.campaigns || []).find((c) => c.id === req.params.id);
    if (!cmp) return res.status(404).json({ error: 'Campaign not found.' });
    cmp.status = parsed.data.status;
    saveStore(store);
    res.json(cmp);
  });

  app.delete('/api/admin/campaigns/:id', requirePerm('marketing.manage'), (req, res) => {
    const store = getStore();
    store.campaigns = (store.campaigns || []).filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });

  app.delete('/api/admin/newsletter/:id', requirePerm('marketing.manage'), (req, res) => {
    const store = getStore();
    store.subscribers = (store.subscribers || []).filter((s) => s.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });

  // ===========================================================================
  // CMS & DESIGN SYSTEM (DRAFT, LIVE PREVIEW, PUBLISH, VERSION HISTORY)
  // ===========================================================================
  app.get('/api/admin/cms', requireAdmin, (req, res) => {
    if (!hasPermission(req, 'cms.manage') && !hasPermission(req, 'design.manage')) {
      return res.status(403).json({ error: 'CMS or Design permission required.' });
    }
    const store = getStore();
    res.json({
      cmsPublished: store.cmsPublished,
      cmsDraft: store.cmsDraft,
      designPublished: store.designPublished,
      designDraft: store.designDraft,
      versions: store.cmsVersions || [],
      cmsVersion: `v${store.cmsVersionCounter || 1}`,
    });
  });

  app.put('/api/admin/cms/draft', requirePerm('cms.manage'), (req, res) => {
    const body = req.body as Partial<CmsConfig>;
    if (!body || !Array.isArray(body.homepageSections) || !Array.isArray(body.pages)) {
      return res.status(400).json({ error: 'Invalid CMS draft payload.' });
    }
    const store = getStore();
    store.cmsDraft = body as CmsConfig;
    saveStore(store);
    res.json({ saved: true, cmsDraft: store.cmsDraft });
  });

  app.post('/api/admin/cms/publish', requirePerm('cms.manage'), (req, res) => {
    const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 160) : 'Published CMS update';
    const store = getStore();
    if (req.body?.cmsDraft && Array.isArray(req.body.cmsDraft.homepageSections)) {
      store.cmsDraft = req.body.cmsDraft as CmsConfig;
    }
    store.cmsPublished = clone(store.cmsDraft!);
    store.cmsVersionCounter = (store.cmsVersionCounter || 1) + 1;
    if (!store.cmsVersions) store.cmsVersions = [];
    store.cmsVersions.unshift({
      id: `ver-${crypto.randomUUID().slice(0, 8)}`,
      label: `v${store.cmsVersionCounter} · CMS`,
      kind: 'cms',
      status: 'published',
      createdAt: new Date().toISOString(),
      createdBy: req.auth?.email || 'Super Admin',
      note,
      cms: clone(store.cmsPublished),
    });
    store.cmsVersions = store.cmsVersions.slice(0, 25);
    pushAuditLog(req, 'PUBLISH', 'CMS', note);
    saveStore(store);
    res.json({
      published: true,
      cmsVersion: `v${store.cmsVersionCounter}`,
      cmsPublished: store.cmsPublished,
      versions: store.cmsVersions,
    });
  });

  app.put('/api/admin/design/draft', requirePerm('design.manage'), (req, res) => {
    const body = req.body as Partial<DesignSystemConfig>;
    if (!body || !body.themes || !body.themes.morning || !body.themes.night) {
      return res.status(400).json({ error: 'Invalid design draft payload.' });
    }
    const store = getStore();
    store.designDraft = body as DesignSystemConfig;
    saveStore(store);
    res.json({ saved: true, designDraft: store.designDraft });
  });

  app.post('/api/admin/design/publish', requirePerm('design.manage'), (req, res) => {
    const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 160) : 'Published design & theme update';
    const store = getStore();
    if (req.body?.designDraft && req.body.designDraft.themes) {
      store.designDraft = req.body.designDraft as DesignSystemConfig;
    }
    store.designPublished = clone(store.designDraft!);
    store.cmsVersionCounter = (store.cmsVersionCounter || 1) + 1;
    if (!store.cmsVersions) store.cmsVersions = [];
    store.cmsVersions.unshift({
      id: `ver-${crypto.randomUUID().slice(0, 8)}`,
      label: `v${store.cmsVersionCounter} · Design`,
      kind: 'design',
      status: 'published',
      createdAt: new Date().toISOString(),
      createdBy: req.auth?.email || 'Super Admin',
      note,
      design: clone(store.designPublished),
    });
    store.cmsVersions = store.cmsVersions.slice(0, 25);
    pushAuditLog(req, 'PUBLISH', 'Design & Theme', note);
    saveStore(store);
    res.json({
      published: true,
      cmsVersion: `v${store.cmsVersionCounter}`,
      designPublished: store.designPublished,
      versions: store.cmsVersions,
    });
  });

  app.post('/api/admin/cms/versions/:id/restore', requirePerm('cms.manage'), (req, res) => {
    const store = getStore();
    const snap = (store.cmsVersions || []).find((v) => v.id === req.params.id);
    if (!snap) return res.status(404).json({ error: 'Version snapshot not found.' });
    if (snap.kind === 'cms' && snap.cms) {
      store.cmsDraft = clone(snap.cms);
    }
    if (snap.kind === 'design' && snap.design) {
      store.designDraft = clone(snap.design);
    }
    pushAuditLog(req, 'RESTORE', snap.kind === 'cms' ? 'CMS' : 'Design', `Restored ${snap.label} into draft`);
    saveStore(store);
    res.json({
      restored: true,
      cmsDraft: store.cmsDraft,
      designDraft: store.designDraft,
    });
  });

  app.post('/api/admin/design/reset', requirePerm('design.manage'), (req, res) => {
    const scope = typeof req.body?.theme === 'string' ? req.body.theme : 'all';
    const store = getStore();
    if (scope === 'all') {
      store.designDraft = clone(DEFAULT_DESIGN_SYSTEM);
    } else if (['morning', 'afternoon', 'evening', 'night'].includes(scope) && store.designDraft) {
      const k = scope as keyof DesignSystemConfig['themes'];
      store.designDraft.themes[k] = clone(DEFAULT_DESIGN_SYSTEM.themes[k]);
    }
    pushAuditLog(req, 'RESET', 'Design & Theme', `Reset theme (${scope}) to default in draft`);
    saveStore(store);
    res.json({ designDraft: store.designDraft });
  });

  // ===========================================================================
  // STAFF USERS & ROLE PERMISSION MATRIX
  // ===========================================================================
  app.get('/api/admin/staff', requirePerm('users.manage'), (_req, res) => {
    const store = getStore();
    const sanitized = (store.adminStaff || []).map(({ passwordHash: _p, ...rest }) => rest);
    res.json({
      staff: sanitized,
      rolePermissions: store.rolePermissions || DEFAULT_ROLE_PERMISSIONS,
      allPermissions: ALL_PERMISSIONS,
    });
  });

  app.post('/api/admin/staff', requirePerm('users.manage'), (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(150),
      password: z.string().min(8).max(120),
      role: z.enum([
        'super_admin',
        'restaurant_manager',
        'order_manager',
        'kitchen_staff',
        'marketing_manager',
        'content_editor',
        'financial_manager',
      ]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid staff member fields (password min 8 chars).' });
    const store = getStore();
    if (!store.adminStaff) store.adminStaff = [];
    const emailLower = parsed.data.email.toLowerCase();
    if (store.adminStaff.some((s) => s.email.toLowerCase() === emailLower)) {
      return res.status(409).json({ error: 'Staff email already exists.' });
    }
    const created = {
      id: `stf-${crypto.randomUUID().slice(0, 6)}`,
      name: parsed.data.name,
      email: emailLower,
      role: parsed.data.role,
      active: true,
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    };
    store.adminStaff.unshift(created);
    pushAuditLog(req, 'CREATE', 'Staff User', `Invited ${created.email} (${created.role})`);
    saveStore(store);
    const { passwordHash: _p, ...rest } = created;
    res.status(201).json(rest);
  });

  app.patch('/api/admin/staff/:id', requirePerm('users.manage'), (req, res) => {
    const schema = z.object({
      role: z
        .enum([
          'super_admin',
          'restaurant_manager',
          'order_manager',
          'kitchen_staff',
          'marketing_manager',
          'content_editor',
          'financial_manager',
        ])
        .optional(),
      active: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid staff update.' });
    const store = getStore();
    const member = (store.adminStaff || []).find((s) => s.id === req.params.id);
    if (!member) return res.status(404).json({ error: 'Staff member not found.' });
    if (parsed.data.role) member.role = parsed.data.role;
    if (parsed.data.active !== undefined) member.active = parsed.data.active;
    pushAuditLog(req, 'UPDATE', 'Staff User', `Updated ${member.email} (${member.role}, active=${member.active})`);
    saveStore(store);
    const { passwordHash: _p, ...rest } = member;
    res.json(rest);
  });

  app.delete('/api/admin/staff/:id', requirePerm('users.manage'), (req, res) => {
    const store = getStore();
    store.adminStaff = (store.adminStaff || []).filter((s) => s.id !== req.params.id);
    pushAuditLog(req, 'DELETE', 'Staff User', `Removed staff ${req.params.id}`);
    saveStore(store);
    res.json({ deleted: true });
  });

  app.put('/api/admin/roles', requirePerm('users.manage'), (req, res) => {
    const schema = z.object({
      role: z.enum([
        'restaurant_manager',
        'order_manager',
        'kitchen_staff',
        'marketing_manager',
        'content_editor',
        'financial_manager',
      ]),
      permissions: z.array(z.string()),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid role permission update.' });
    const store = getStore();
    if (!store.rolePermissions) store.rolePermissions = clone(DEFAULT_ROLE_PERMISSIONS);
    const allowed = parsed.data.permissions.filter((p) =>
      ALL_PERMISSIONS.includes(p as AdminPermission)
    ) as AdminPermission[];
    store.rolePermissions[parsed.data.role] = allowed;
    pushAuditLog(req, 'UPDATE', 'Role Permissions', `Updated permissions for ${parsed.data.role}`);
    saveStore(store);
    res.json(store.rolePermissions);
  });

  // ===========================================================================
  // NOTIFICATIONS, AUDIT LOGS, EXPORTS & BACKUP
  // ===========================================================================
  app.get('/api/admin/notifications', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({
      notifications: store.notifications || [],
      prefs: store.notificationPrefs,
    });
  });

  app.post('/api/admin/notifications/read-all', requireAdmin, (_req, res) => {
    const store = getStore();
    for (const n of store.notifications || []) n.read = true;
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/notifications/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const n = (store.notifications || []).find((x) => x.id === req.params.id);
    if (n) n.read = true;
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/admin/notification-prefs', requireAdmin, (req, res) => {
    const schema = z.object({
      newOrders: z.boolean(),
      cancelledOrders: z.boolean(),
      newReservations: z.boolean(),
      lowInventory: z.boolean(),
      reviews: z.boolean(),
      refunds: z.boolean(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid notification preferences.' });
    const store = getStore();
    store.notificationPrefs = parsed.data;
    saveStore(store);
    res.json(store.notificationPrefs);
  });

  app.get('/api/admin/audit-logs', requirePerm('logs.view'), (_req, res) => {
    res.json(getStore().auditLogs || []);
  });

  app.get('/api/admin/export/analytics.csv', requirePerm('analytics.view'), (req, res) => {
    const range = String(req.query.range || '30d');
    const data = buildAnalytics(range);
    const header = ['Date', 'Revenue', 'Expenses', 'Net Cash Flow', 'Orders'].map(escapeCsvCell).join(',');
    const rows = data.revenueSeries.map((r) =>
      [r.date, r.revenue.toFixed(2), r.expenses.toFixed(2), r.profit.toFixed(2), r.orders].map(escapeCsvCell).join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="suyan-analytics-${range}.csv"`);
    res.send([header, ...rows].join('\n'));
  });

  app.get('/api/admin/export/expenses.csv', requirePerm('finance.manage'), (_req, res) => {
    const exps = getStore().expenses || [];
    const header = ['Date', 'Title', 'Category', 'Vendor', 'Amount', 'Recorded By'].map(escapeCsvCell).join(',');
    const rows = exps.map((e) =>
      [e.date, e.title, e.category, e.vendor, e.amount.toFixed(2), e.recordedBy].map(escapeCsvCell).join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="suyan-expenses.csv"');
    res.send([header, ...rows].join('\n'));
  });

  app.get('/api/admin/backup', requirePerm('backup.manage'), (req, res) => {
    const store = getStore();
    const safeBackup = {
      exportedAt: new Date().toISOString(),
      restaurant: store.settings.name,
      settings: store.settings,
      categories: store.categories,
      products: store.products,
      tables: store.tables,
      ingredients: store.ingredients,
      purchases: store.purchases,
      expenses: store.expenses,
      orders: store.orders,
      reservations: store.reservations,
      coupons: store.coupons,
      banners: store.banners,
      campaigns: store.campaigns,
      reviews: store.reviews,
      subscribers: store.subscribers,
      cmsPublished: store.cmsPublished,
      designPublished: store.designPublished,
      cmsVersions: store.cmsVersions,
      rolePermissions: store.rolePermissions,
    };
    pushAuditLog(req, 'BACKUP', 'Database', 'Exported sanitized JSON database snapshot');
    saveStore(store);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="suyan-backup.json"');
    res.send(JSON.stringify(safeBackup, null, 2));
  });
}
