import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { getStore, saveStore, UPLOADS_DIR } from './server/store.ts';
import {
  getPermissionsForRole,
  pushAuditLog,
  pushNotification,
  registerEnterpriseRoutes,
} from './server/enterpriseRoutes.ts';
import type { AdminRole, Order, Reservation, UserProfile, AdminDashboardData } from './src/types.ts';

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  sub: string;
  role: 'customer' | 'admin';
  email: string;
  adminRole?: AdminRole;
  adminName?: string;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      auth?: SessionPayload;
    }
  }
}

// =============================================================================
// CRYPTO & TOKEN HELPERS
// =============================================================================

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signToken(payload: Omit<SessionPayload, 'exp'>, ttlHours = 24): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractAuth(req: Request): SessionPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7).trim());
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const payload = extractAuth(req);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const payload = extractAuth(req);
  if (!payload || payload.role !== 'admin') {
    return res.status(403).json({ error: 'Admin authorization required.' });
  }
  req.auth = payload;
  next();
}

function sanitizeUser(user: {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  addresses: UserProfile['addresses'];
  favoriteIds: string[];
  createdAt: string;
}): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: user.addresses,
    favoriteIds: user.favoriteIds,
    createdAt: user.createdAt,
  };
}

function hasEnvAdminPasscode(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

function verifyAdminPasscode(passcode: string): boolean {
  if (hasEnvAdminPasscode()) {
    const expected = Buffer.from(process.env.ADMIN_PASSCODE!.trim());
    const provided = Buffer.from(passcode);
    if (expected.length !== provided.length) return false;
    return crypto.timingSafeEqual(expected, provided);
  }
  const store = getStore();
  if (!store.adminCredentialHash) return false;
  return verifyPassword(passcode, store.adminCredentialHash);
}

function computeSafeTotals(
  items: { productId: string; quantity: number; selectedOptions: { group: string; label: string }[]; note?: string }[],
  fulfillmentType: 'delivery' | 'pickup',
  couponCode?: string
) {
  const store = getStore();
  const resolvedItems: Order['items'] = [];
  let subtotal = 0;

  for (const raw of items) {
    const product = store.products.find((p) => p.id === raw.productId);
    if (!product || !product.available) {
      throw new Error(`One of the selected dishes is currently unavailable.`);
    }
    const qty = Math.max(1, Math.min(25, Math.floor(raw.quantity)));
    let unitPrice = product.price;
    const validOptions: { group: string; label: string; priceDelta: number }[] = [];

    for (const opt of raw.selectedOptions || []) {
      const grp = product.customizations.find((g) => g.name === opt.group);
      const foundOpt = grp?.options.find((o) => o.label === opt.label);
      if (foundOpt) {
        unitPrice += foundOpt.priceDelta;
        validOptions.push({ group: opt.group, label: opt.label, priceDelta: foundOpt.priceDelta });
      }
    }

    unitPrice = Number(unitPrice.toFixed(2));
    subtotal += unitPrice * qty;
    resolvedItems.push({
      productId: product.id,
      name: product.name,
      price: unitPrice,
      quantity: qty,
      selectedOptions: validOptions,
      note: raw.note ? raw.note.slice(0, 200) : undefined,
    });
  }

  subtotal = Number(subtotal.toFixed(2));

  let discount = 0;
  let appliedCoupon: string | undefined;
  if (couponCode && couponCode.trim()) {
    const code = couponCode.trim().toUpperCase();
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (coupon && subtotal >= coupon.minOrder) {
      const expTime = new Date(coupon.expiresAt).getTime();
      if (!Number.isNaN(expTime) && expTime >= Date.now() - 86400000) {
        if (coupon.discountType === 'percent') {
          discount = Number(((subtotal * coupon.value) / 100).toFixed(2));
        } else {
          discount = Math.min(subtotal, Number(coupon.value.toFixed(2)));
        }
        appliedCoupon = coupon.code.toUpperCase();
      }
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const deliveryFee =
    fulfillmentType === 'delivery' && discountedSubtotal < store.settings.freeDeliveryThreshold
      ? store.settings.deliveryFee
      : 0;
  const tax = Number((discountedSubtotal * store.settings.taxRate).toFixed(2));
  const total = Number((discountedSubtotal + deliveryFee + tax).toFixed(2));

  return { resolvedItems, subtotal, discount, appliedCoupon, deliveryFee, tax, total };
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

// =============================================================================
// EXPRESS APP SETUP
// =============================================================================

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded images safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'ignore',
      index: false,
      maxAge: '1d',
    })
  );

  // ---------------------------------------------------------------------------
  // PUBLIC BOOTSTRAP
  // ---------------------------------------------------------------------------
  app.get('/api/bootstrap', (_req, res) => {
    const store = getStore();
    const activeBanner = store.banners.find((b) => b.active) || null;
    const availablePromoCodes = store.coupons
      .filter((c) => c.active && new Date(c.expiresAt).getTime() >= Date.now() - 86400000)
      .map((c) => ({ code: c.code, description: c.description, minOrder: c.minOrder }));

    const cmsVersion = `v${store.cmsVersionCounter || 1}`;
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('ETag', `"suyan-${cmsVersion}"`);
    res.json({
      settings: store.settings,
      categories: [...store.categories].sort((a, b) => a.sortOrder - b.sortOrder),
      products: store.products,
      tables: store.tables,
      activeBanner,
      availablePromoCodes,
      cms: store.cmsPublished,
      design: store.designPublished,
      reviews: (store.reviews || []).filter((r) => r.status === 'published'),
      cmsVersion,
    });
  });

  // ---------------------------------------------------------------------------
  // COUPON PREVIEW
  // ---------------------------------------------------------------------------
  app.post('/api/coupons/validate', (req, res) => {
    const schema = z.object({
      code: z.string().min(1).max(40),
      subtotal: z.number().nonnegative(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid coupon request.' });

    const store = getStore();
    const normalized = parsed.data.code.trim().toUpperCase();
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
    if (!coupon) {
      return res.status(404).json({ error: 'Coupon code not found or inactive.' });
    }
    if (new Date(coupon.expiresAt).getTime() < Date.now() - 86400000) {
      return res.status(400).json({ error: 'This coupon has expired.' });
    }
    if (parsed.data.subtotal < coupon.minOrder) {
      return res.status(400).json({
        error: `Minimum order of ${store.settings.currencySymbol}${coupon.minOrder.toFixed(2)} required.`,
      });
    }

    const discount =
      coupon.discountType === 'percent'
        ? Number(((parsed.data.subtotal * coupon.value) / 100).toFixed(2))
        : Math.min(parsed.data.subtotal, coupon.value);

    res.json({
      code: coupon.code.toUpperCase(),
      description: coupon.description,
      discountType: coupon.discountType,
      value: coupon.value,
      discount,
    });
  });

  // ---------------------------------------------------------------------------
  // ORDERS (PUBLIC CHECKOUT + TRACKING)
  // ---------------------------------------------------------------------------
  app.post('/api/orders', (req, res) => {
    const schema = z.object({
      customerName: z.string().trim().min(2).max(100),
      customerEmail: z.string().trim().email().max(150),
      customerPhone: z.string().trim().min(6).max(30),
      fulfillmentType: z.enum(['delivery', 'pickup']),
      deliveryAddress: z.string().trim().max(260).optional(),
      couponCode: z.string().trim().max(40).optional(),
      paymentMethod: z.enum(['card', 'apple_pay', 'pay_at_pickup']),
      notes: z.string().trim().max(300).optional(),
      items: z
        .array(
          z.object({
            productId: z.string().min(1),
            quantity: z.number().int().min(1).max(25),
            selectedOptions: z
              .array(z.object({ group: z.string(), label: z.string() }))
              .optional()
              .default([]),
            note: z.string().max(200).optional(),
          })
        )
        .min(1)
        .max(40),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all required checkout fields.' });
    }
    if (parsed.data.fulfillmentType === 'delivery' && (!parsed.data.deliveryAddress || parsed.data.deliveryAddress.length < 6)) {
      return res.status(400).json({ error: 'Please provide a complete delivery address.' });
    }

    try {
      const store = getStore();
      const auth = extractAuth(req);
      const totals = computeSafeTotals(parsed.data.items, parsed.data.fulfillmentType, parsed.data.couponCode);

      const orderNumber = `SY-${store.orderCounter++}`;
      const now = new Date().toISOString();
      const order: Order = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        orderNumber,
        userId: auth?.role === 'customer' ? auth.sub : undefined,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail,
        customerPhone: parsed.data.customerPhone,
        fulfillmentType: parsed.data.fulfillmentType,
        deliveryAddress: parsed.data.fulfillmentType === 'delivery' ? parsed.data.deliveryAddress : undefined,
        items: totals.resolvedItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        couponCode: totals.appliedCoupon,
        deliveryFee: totals.deliveryFee,
        tax: totals.tax,
        total: totals.total,
        paymentMethod: parsed.data.paymentMethod,
        paymentStatus: parsed.data.paymentMethod === 'pay_at_pickup' ? 'pending' : 'paid',
        status: 'pending',
        notes: parsed.data.notes,
        createdAt: now,
        updatedAt: now,
      };

      // Update product sales counts and coupon usage
      for (const item of order.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        if (prod) prod.salesCount += item.quantity;
      }
      if (totals.appliedCoupon) {
        const cpn = store.coupons.find((c) => c.code.toUpperCase() === totals.appliedCoupon);
        if (cpn) cpn.usageCount += 1;
      }

      store.orders.unshift(order);
      saveStore(store);

      res.status(201).json(order);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Order could not be processed.' });
    }
  });

  // ---------------------------------------------------------------------------
  // RESERVATIONS (PUBLIC BOOKING + AVAILABILITY)
  // ---------------------------------------------------------------------------
  app.get('/api/reservations/availability', (req, res) => {
    const date = String(req.query.date || '');
    const guests = Math.max(1, Math.min(12, Number(req.query.guests || 2)));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Valid date (YYYY-MM-DD) required.' });
    }

    const store = getStore();
    const timeSlots = ['11:30', '12:15', '13:00', '13:45', '17:30', '18:15', '19:00', '19:45', '20:30', '21:15'];
    const matchingTables = store.tables.filter((t) => t.capacity >= guests);

    const slots = timeSlots.map((time) => {
      const taken = store.reservations.filter(
        (r) => r.date === date && r.time === time && r.status !== 'cancelled'
      ).length;
      const availableTables = Math.max(0, matchingTables.length - Math.floor(taken * 0.7));
      return {
        time,
        available: availableTables > 0,
        remainingTables: availableTables,
      };
    });

    res.json({ date, guests, slots });
  });

  app.post('/api/reservations', (req, res) => {
    const schema = z.object({
      guestName: z.string().trim().min(2).max(100),
      guestEmail: z.string().trim().email().max(150),
      guestPhone: z.string().trim().min(6).max(30),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z.string().regex(/^\d{2}:\d{2}$/),
      guests: z.number().int().min(1).max(12),
      zonePreference: z.enum(['Main Room', 'Bamboo Courtyard', 'Tea Counter', 'Private Salon', 'No Preference']),
      occasion: z.string().trim().max(80).optional(),
      specialRequests: z.string().trim().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all reservation fields.' });
    }

    const store = getStore();
    const auth = extractAuth(req);
    const assignedTable =
      store.tables.find(
        (t) =>
          t.capacity >= parsed.data.guests &&
          (parsed.data.zonePreference === 'No Preference' || t.zone === parsed.data.zonePreference)
      ) || store.tables.find((t) => t.capacity >= parsed.data.guests);

    const reservation: Reservation = {
      id: `res-${crypto.randomUUID().slice(0, 8)}`,
      confirmationCode: `SYR-${store.reservationCounter++}`,
      userId: auth?.role === 'customer' ? auth.sub : undefined,
      guestName: parsed.data.guestName,
      guestEmail: parsed.data.guestEmail,
      guestPhone: parsed.data.guestPhone,
      date: parsed.data.date,
      time: parsed.data.time,
      guests: parsed.data.guests,
      zonePreference: parsed.data.zonePreference,
      tableId: assignedTable?.id,
      occasion: parsed.data.occasion,
      specialRequests: parsed.data.specialRequests,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    store.reservations.unshift(reservation);
    saveStore(store);

    res.status(201).json(reservation);
  });

  // ---------------------------------------------------------------------------
  // CUSTOMER AUTH & PROFILE
  // ---------------------------------------------------------------------------
  app.post('/api/auth/register', (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      email: z.string().trim().email().max(150),
      phone: z.string().trim().min(6).max(30),
      password: z.string().min(6).max(120),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid name, email, phone, and password (6+ chars) required.' });
    }

    const store = getStore();
    const emailLower = parsed.data.email.toLowerCase();
    const existing = store.users.find((u) => u.email.toLowerCase() === emailLower);
    if (existing && existing.passwordHash) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    let user = existing;
    if (user) {
      user.name = parsed.data.name;
      user.phone = parsed.data.phone;
      user.passwordHash = hashPassword(parsed.data.password);
    } else {
      user = {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        name: parsed.data.name,
        email: emailLower,
        phone: parsed.data.phone,
        role: 'customer',
        addresses: [],
        favoriteIds: [],
        passwordHash: hashPassword(parsed.data.password),
        createdAt: new Date().toISOString(),
      };
      store.users.unshift(user);
    }
    saveStore(store);

    const token = signToken({ sub: user.id, role: 'customer', email: user.email });
    res.status(201).json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const schema = z.object({
      email: z.string().trim().email().max(150),
      password: z.string().min(1).max(120),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid email and password.' });
    }

    const store = getStore();
    const user = store.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
    if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({ sub: user.id, role: 'customer', email: user.email });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/account/me', requireAuth, (req, res) => {
    if (req.auth?.role === 'admin') {
      return res.json({ role: 'admin', email: req.auth.email });
    }
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth!.sub);
    if (!user) return res.status(404).json({ error: 'Account not found.' });

    const orders = store.orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const reservations = store.reservations.filter(
      (r) => r.userId === user.id || r.guestEmail.toLowerCase() === user.email.toLowerCase()
    );

    res.json({ user: sanitizeUser(user), orders, reservations });
  });

  app.put('/api/account/profile', requireAuth, (req, res) => {
    if (req.auth?.role !== 'customer') return res.status(403).json({ error: 'Customer account required.' });
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      phone: z.string().trim().min(6).max(30),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid profile details.' });

    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth!.sub);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    user.name = parsed.data.name;
    user.phone = parsed.data.phone;
    saveStore(store);
    res.json(sanitizeUser(user));
  });

  app.post('/api/account/addresses', requireAuth, (req, res) => {
    if (req.auth?.role !== 'customer') return res.status(403).json({ error: 'Customer account required.' });
    const schema = z.object({
      label: z.string().trim().min(1).max(40),
      street: z.string().trim().min(4).max(140),
      apartment: z.string().trim().max(40).optional(),
      city: z.string().trim().min(2).max(80),
      postalCode: z.string().trim().min(3).max(20),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid address fields.' });

    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth!.sub);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    user.addresses.push({ id: `addr-${crypto.randomUUID().slice(0, 6)}`, ...parsed.data });
    saveStore(store);
    res.status(201).json(sanitizeUser(user));
  });

  app.delete('/api/account/addresses/:id', requireAuth, (req, res) => {
    if (req.auth?.role !== 'customer') return res.status(403).json({ error: 'Customer account required.' });
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth!.sub);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    user.addresses = user.addresses.filter((a) => a.id !== req.params.id);
    saveStore(store);
    res.json(sanitizeUser(user));
  });

  app.post('/api/account/favorites/:productId', requireAuth, (req, res) => {
    if (req.auth?.role !== 'customer') return res.status(403).json({ error: 'Customer account required.' });
    const store = getStore();
    const user = store.users.find((u) => u.id === req.auth!.sub);
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    const pid = req.params.productId;
    if (!store.products.some((p) => p.id === pid)) {
      return res.status(404).json({ error: 'Dish not found.' });
    }
    if (user.favoriteIds.includes(pid)) {
      user.favoriteIds = user.favoriteIds.filter((id) => id !== pid);
    } else {
      user.favoriteIds.push(pid);
    }
    saveStore(store);
    res.json(sanitizeUser(user));
  });

  // ---------------------------------------------------------------------------
  // ADMIN AUTH (ENV PASSCODE OR ONE-TIME FIRST-RUN CLAIM)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/status', (_req, res) => {
    const store = getStore();
    const envConfigured = hasEnvAdminPasscode();
    res.json({
      setupRequired: !envConfigured && !store.adminCredentialHash,
      envManaged: envConfigured,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const store = getStore();
    if (hasEnvAdminPasscode() || store.adminCredentialHash) {
      return res.status(409).json({ error: 'Admin passcode is already configured.' });
    }
    const schema = z.object({ passcode: z.string().min(8).max(120) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Choose a strong passcode of at least 8 characters.' });
    }
    store.adminCredentialHash = hashPassword(parsed.data.passcode);
    saveStore(store);

    const token = signToken(
      {
        sub: 'admin-root',
        role: 'admin',
        email: store.settings.email,
        adminRole: 'super_admin',
        adminName: 'Super Admin',
      },
      12
    );
    res.status(201).json({
      token,
      adminUser: { id: 'admin-root', name: 'Super Admin', email: store.settings.email, role: 'super_admin' },
      permissions: getPermissionsForRole('super_admin'),
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const store = getStore();
    // Mode 1: Staff email + password login
    if (req.body?.email && req.body?.password) {
      const schema = z.object({
        email: z.string().trim().email().max(150),
        password: z.string().min(1).max(120),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Valid email and password are required.' });
      const staff = (store.adminStaff || []).find(
        (s) => s.email.toLowerCase() === parsed.data.email.toLowerCase() && s.active
      );
      if (!staff || !verifyPassword(parsed.data.password, staff.passwordHash)) {
        return res.status(401).json({ error: 'Invalid staff credentials or account disabled.' });
      }
      staff.lastLoginAt = new Date().toISOString();
      const token = signToken(
        {
          sub: staff.id,
          role: 'admin',
          email: staff.email,
          adminRole: staff.role,
          adminName: staff.name,
        },
        12
      );
      pushAuditLog(
        { auth: { sub: staff.id, role: 'admin', email: staff.email, adminRole: staff.role, exp: Date.now() } } as Request,
        'LOGIN',
        'Admin Studio',
        `${staff.name} signed in as ${staff.role}`
      );
      saveStore(store);
      return res.json({
        token,
        adminUser: { id: staff.id, name: staff.name, email: staff.email, role: staff.role },
        permissions: getPermissionsForRole(staff.role),
      });
    }

    // Mode 2: Root Super Admin passcode login
    const schema = z.object({ passcode: z.string().min(1).max(120) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Passcode or staff credentials are required.' });
    }
    if (!verifyAdminPasscode(parsed.data.passcode)) {
      return res.status(401).json({ error: 'Invalid admin passcode.' });
    }
    const token = signToken(
      {
        sub: 'admin-root',
        role: 'admin',
        email: store.settings.email,
        adminRole: 'super_admin',
        adminName: 'Super Admin',
      },
      12
    );
    res.json({
      token,
      adminUser: { id: 'admin-root', name: 'Super Admin', email: store.settings.email, role: 'super_admin' },
      permissions: getPermissionsForRole('super_admin'),
    });
  });

  // ---------------------------------------------------------------------------
  // ADMIN DASHBOARD & ANALYTICS
  // ---------------------------------------------------------------------------
  app.get('/api/admin/dashboard', requireAdmin, (req, res) => {
    const store = getStore();
    const rangeDays = Math.max(7, Math.min(90, Number(req.query.days || 14)));
    const cutoff = Date.now() - rangeDays * 86400000;

    const validOrders = store.orders.filter((o) => o.status !== 'cancelled');
    const rangedOrders = validOrders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);

    const revenue = Number(rangedOrders.reduce((s, o) => s + o.total, 0).toFixed(2));
    const totalOrders = store.orders.length;
    const pendingOrders = store.orders.filter((o) => ['pending', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)).length;
    const completedOrders = store.orders.filter((o) => o.status === 'completed').length;
    const averageOrderValue = rangedOrders.length > 0 ? Number((revenue / rangedOrders.length).toFixed(2)) : 0;

    // Build 7-day trend
    const trendMap = new Map<string, { label: string; revenue: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      trendMap.set(key, { label, revenue: 0, orders: 0 });
    }
    for (const o of validOrders) {
      const key = o.createdAt.slice(0, 10);
      const entry = trendMap.get(key);
      if (entry) {
        entry.revenue = Number((entry.revenue + o.total).toFixed(2));
        entry.orders += 1;
      }
    }

    // Category performance from real orders
    const catTotals = new Map<string, { category: string; revenue: number; units: number }>();
    for (const o of validOrders) {
      for (const item of o.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        const cat = store.categories.find((c) => c.id === prod?.categoryId);
        const catName = cat ? cat.name : 'Other';
        const cur = catTotals.get(catName) || { category: catName, revenue: 0, units: 0 };
        cur.revenue = Number((cur.revenue + item.price * item.quantity).toFixed(2));
        cur.units += item.quantity;
        catTotals.set(catName, cur);
      }
    }

    const bestSellers = [...store.products]
      .sort((a, b) => b.salesCount - a.salesCount)
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        name: p.name,
        chineseName: p.chineseName,
        units: p.salesCount,
        revenue: Number((p.salesCount * p.price).toFixed(2)),
      }));

    const payload: AdminDashboardData = {
      metrics: {
        revenue,
        totalOrders,
        pendingOrders,
        completedOrders,
        activeCustomers: store.users.length,
        totalReservations: store.reservations.filter((r) => r.status !== 'cancelled').length,
        averageOrderValue,
      },
      revenueTrend: Array.from(trendMap.values()),
      categoryPerformance: Array.from(catTotals.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
      bestSellers,
      recentOrders: store.orders.slice(0, 8),
    };

    res.json(payload);
  });

  app.get('/api/admin/export/orders', requireAdmin, (_req, res) => {
    const store = getStore();
    const header = ['Order #', 'Date', 'Customer', 'Email', 'Type', 'Status', 'Payment', 'Subtotal', 'Discount', 'Tax', 'Total'].join(',');
    const rows = store.orders.map((o) =>
      [
        o.orderNumber,
        o.createdAt,
        o.customerName,
        o.customerEmail,
        o.fulfillmentType,
        o.status,
        o.paymentStatus,
        o.subtotal.toFixed(2),
        o.discount.toFixed(2),
        o.tax.toFixed(2),
        o.total.toFixed(2),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="su-yan-orders.csv"');
    res.send([header, ...rows].join('\n'));
  });

  // ---------------------------------------------------------------------------
  // ADMIN IMAGE UPLOAD (VALIDATED & PATH-CONFINED)
  // ---------------------------------------------------------------------------
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const schema = z.object({
      dataUrl: z.string().min(20).max(7_000_000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid image payload.' });

    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(parsed.data.dataUrl);
    if (!match) {
      return res.status(400).json({ error: 'Only PNG, JPG, and WebP images are supported.' });
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
    }

    const fileName = `dish-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload destination.' });
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(targetPath, buf);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // ---------------------------------------------------------------------------
  // ADMIN MENU MANAGEMENT
  // ---------------------------------------------------------------------------
  const productSchema = z.object({
    categoryId: z.string().min(1),
    name: z.string().trim().min(2).max(120),
    chineseName: z.string().trim().max(40).default(''),
    description: z.string().trim().min(6).max(500),
    story: z.string().trim().max(500).default(''),
    price: z.number().positive().max(10000),
    compareAtPrice: z.number().positive().max(10000).optional(),
    imageUrl: z.string().max(400).optional(),
    accentHue: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#3A5A4B'),
    ingredients: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
    dietaryTags: z
      .array(z.enum(['Vegetarian', 'Vegan', 'Gluten-Free', 'Shellfish', 'Signature', 'Seasonal', 'Chef Special', 'Popular']))
      .default([]),
    spiceLevel: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).default(0),
    available: z.boolean().default(true),
    featured: z.boolean().default(false),
    prepMinutes: z.number().int().min(1).max(120).default(15),
    servingNote: z.string().trim().max(120).default(''),
  });

  function isSafeImageUrl(url?: string): boolean {
    if (!url) return true;
    return url.startsWith('/uploads/') || url.startsWith('/src/assets/images/') || url.startsWith('https://');
  }

  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    res.json(getStore().products);
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success || !isSafeImageUrl(parsed.data.imageUrl)) {
      return res.status(400).json({ error: 'Invalid dish fields or image URL.' });
    }
    const store = getStore();
    const newProduct = {
      id: `dish-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      customizations: [],
      salesCount: 0,
    };
    store.products.unshift(newProduct);
    saveStore(store);
    res.status(201).json(newProduct);
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success || !isSafeImageUrl(parsed.data.imageUrl)) {
      return res.status(400).json({ error: 'Invalid dish update payload.' });
    }
    const store = getStore();
    const prod = store.products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({ error: 'Dish not found.' });
    Object.assign(prod, parsed.data);
    saveStore(store);
    res.json(prod);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const store = getStore();
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Dish not found.' });
    store.products.splice(idx, 1);
    saveStore(store);
    res.json({ deleted: true });
  });

  // ---------------------------------------------------------------------------
  // ADMIN ORDER MANAGEMENT
  // ---------------------------------------------------------------------------
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json(getStore().orders);
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const schema = z.object({
      status: z.enum(['pending', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled']).optional(),
      paymentStatus: z.enum(['paid', 'pending', 'refunded']).optional(),
      priority: z.enum(['normal', 'rush']).optional(),
      assignedDriver: z.string().trim().max(80).optional(),
      kitchenNotes: z.string().trim().max(240).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid order update.' });
    const store = getStore();
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    if (parsed.data.status) {
      order.status = parsed.data.status;
      if (parsed.data.status === 'preparing' && !order.prepStartedAt) {
        order.prepStartedAt = new Date().toISOString();
      }
      if (parsed.data.status === 'ready' && !order.readyAt) {
        order.readyAt = new Date().toISOString();
      }
      if (parsed.data.status === 'cancelled') {
        pushNotification('order', `Order ${order.orderNumber} cancelled`, `Customer: ${order.customerName}`, 'orders');
      }
    }
    if (parsed.data.paymentStatus) {
      order.paymentStatus = parsed.data.paymentStatus;
      if (parsed.data.paymentStatus === 'refunded') {
        pushNotification('refund', `Refund issued: ${order.orderNumber}`, `$${order.total.toFixed(2)} refunded to ${order.customerName}`, 'refunds');
      }
    }
    if (parsed.data.priority !== undefined) order.priority = parsed.data.priority;
    if (parsed.data.assignedDriver !== undefined) order.assignedDriver = parsed.data.assignedDriver;
    if (parsed.data.kitchenNotes !== undefined) order.kitchenNotes = parsed.data.kitchenNotes;
    order.updatedAt = new Date().toISOString();
    pushAuditLog(req, 'UPDATE', 'Order', `Order ${order.orderNumber} → ${order.status} / ${order.paymentStatus}`);
    saveStore(store);
    res.json(order);
  });

  // ---------------------------------------------------------------------------
  // ADMIN CUSTOMERS
  // ---------------------------------------------------------------------------
  app.get('/api/admin/customers', requireAdmin, (_req, res) => {
    const store = getStore();
    const customers = store.users.map((u) => {
      const custOrders = store.orders.filter(
        (o) => o.userId === u.id || o.customerEmail.toLowerCase() === u.email.toLowerCase()
      );
      const totalSpent = Number(
        custOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0).toFixed(2)
      );
      return {
        ...sanitizeUser(u),
        orderCount: custOrders.length,
        totalSpent,
      };
    });
    res.json(customers);
  });

  // ---------------------------------------------------------------------------
  // ADMIN RESERVATIONS & TABLES
  // ---------------------------------------------------------------------------
  app.get('/api/admin/reservations', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({ reservations: store.reservations, tables: store.tables });
  });

  app.patch('/api/admin/reservations/:id', requireAdmin, (req, res) => {
    const schema = z.object({
      status: z.enum(['confirmed', 'seated', 'completed', 'cancelled']).optional(),
      tableId: z.string().max(40).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid reservation update.' });
    const store = getStore();
    const reservation = store.reservations.find((r) => r.id === req.params.id);
    if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
    if (parsed.data.status) reservation.status = parsed.data.status;
    if (parsed.data.tableId !== undefined) reservation.tableId = parsed.data.tableId;
    saveStore(store);
    res.json(reservation);
  });

  app.patch('/api/admin/tables/:id', requireAdmin, (req, res) => {
    const schema = z.object({
      status: z.enum(['available', 'reserved', 'occupied']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid table status.' });
    const store = getStore();
    const tbl = store.tables.find((t) => t.id === req.params.id);
    if (!tbl) return res.status(404).json({ error: 'Table not found.' });
    tbl.status = parsed.data.status;
    saveStore(store);
    res.json(tbl);
  });

  // ---------------------------------------------------------------------------
  // ADMIN MARKETING (COUPONS & BANNERS)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/marketing', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({ coupons: store.coupons, banners: store.banners });
  });

  app.post('/api/admin/coupons', requireAdmin, (req, res) => {
    const schema = z.object({
      code: z.string().trim().min(3).max(24).regex(/^[A-Za-z0-9_-]+$/),
      description: z.string().trim().min(4).max(160),
      discountType: z.enum(['percent', 'fixed']),
      value: z.number().positive().max(500),
      minOrder: z.number().nonnegative().max(10000),
      expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid coupon details.' });

    const store = getStore();
    const codeUpper = parsed.data.code.toUpperCase();
    if (store.coupons.some((c) => c.code.toUpperCase() === codeUpper)) {
      return res.status(409).json({ error: 'Coupon code already exists.' });
    }
    const coupon = {
      id: `cpn-${crypto.randomUUID().slice(0, 6)}`,
      ...parsed.data,
      code: codeUpper,
      active: true,
      usageCount: 0,
    };
    store.coupons.unshift(coupon);
    saveStore(store);
    res.status(201).json(coupon);
  });

  app.patch('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    const schema = z.object({ active: z.boolean() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid coupon status.' });
    const store = getStore();
    const coupon = store.coupons.find((c) => c.id === req.params.id);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found.' });
    coupon.active = parsed.data.active;
    saveStore(store);
    res.json(coupon);
  });

  app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    const store = getStore();
    store.coupons = store.coupons.filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ deleted: true });
  });

  app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
    const schema = z.object({
      title: z.string().trim().min(3).max(120),
      subtitle: z.string().trim().max(240),
      code: z.string().trim().max(24).optional(),
      active: z.boolean(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid banner details.' });
    const store = getStore();
    const banner = store.banners.find((b) => b.id === req.params.id);
    if (!banner) return res.status(404).json({ error: 'Banner not found.' });
    Object.assign(banner, parsed.data);
    saveStore(store);
    res.json(banner);
  });

  // ---------------------------------------------------------------------------
  // ADMIN RESTAURANT CONFIGURATION
  // ---------------------------------------------------------------------------
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(1).max(80),
      chineseName: z.string().trim().max(20),
      tagline: z.string().trim().max(140),
      email: z.string().trim().email().max(120),
      phone: z.string().trim().max(40),
      address: z.string().trim().max(160),
      city: z.string().trim().max(100),
      currency: z.string().trim().min(3).max(5),
      currencySymbol: z.string().trim().min(1).max(3),
      taxRate: z.number().min(0).max(0.35),
      deliveryFee: z.number().min(0).max(100),
      freeDeliveryThreshold: z.number().min(0).max(1000),
      deliveryEnabled: z.boolean(),
      pickupEnabled: z.boolean(),
      reservationsEnabled: z.boolean(),
      openingHours: z.array(z.object({ day: z.string().max(60), hours: z.string().max(120) })).max(10),
      autoStockAvailability: z.boolean().optional(),
      loyaltyPointsPerDollar: z.number().min(0).max(50).optional(),
      paymentMethods: z
        .object({ card: z.boolean(), applePay: z.boolean(), payAtPickup: z.boolean() })
        .optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid restaurant settings.' });
    const store = getStore();
    store.settings = { ...store.settings, ...parsed.data };
    pushAuditLog(req, 'UPDATE', 'Settings', 'Updated restaurant configuration & operational rules');
    saveStore(store);
    res.json(store.settings);
  });

  // Register enterprise RBAC, Analytics, CMS, Design, Inventory, Finance & Logs routes
  registerEnterpriseRoutes(app, { requireAdmin, hashPassword, escapeCsvCell });

  return app;
}

export const app = createApp();

export async function startServer() {
  // ---------------------------------------------------------------------------
  // STATIC / VITE MIDDLEWARE
  // ---------------------------------------------------------------------------
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found.' });
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sù Yán platform listening on http://localhost:${PORT}`);
  });
}

const isMainModule =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (!IS_VERCEL && isMainModule) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
