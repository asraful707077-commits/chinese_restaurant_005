import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInitialStore, type PersistedStore } from './seedData.ts';
import {
  DEFAULT_AUDIT_LOGS,
  DEFAULT_CAMPAIGNS,
  DEFAULT_CMS_CONFIG,
  DEFAULT_DASHBOARD_WIDGETS,
  DEFAULT_DESIGN_SYSTEM,
  DEFAULT_EXPENSES,
  DEFAULT_INGREDIENTS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_NOTIFICATION_PREFS,
  DEFAULT_PURCHASES,
  DEFAULT_REVIEWS,
  DEFAULT_ROLE_PERMISSIONS,
  DEFAULT_SUBSCRIBERS,
} from './defaults.ts';

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const SEED_STORE_PATH = path.resolve(process.cwd(), 'data', 'store.json');
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'suyan-data')
  : path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let memoryStore: PersistedStore | null = null;

function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function hydrateStoreDefaults(store: PersistedStore): boolean {
  let dirty = false;

  if (!store.adminStaff) {
    store.adminStaff = [];
    dirty = true;
  }
  if (!store.rolePermissions) {
    store.rolePermissions = clone(DEFAULT_ROLE_PERMISSIONS);
    dirty = true;
  }
  if (!store.ingredients) {
    store.ingredients = clone(DEFAULT_INGREDIENTS);
    dirty = true;
  }
  if (!store.purchases) {
    store.purchases = clone(DEFAULT_PURCHASES);
    dirty = true;
  }
  if (!store.expenses) {
    store.expenses = clone(DEFAULT_EXPENSES);
    dirty = true;
  }
  if (!store.reviews) {
    store.reviews = clone(DEFAULT_REVIEWS);
    dirty = true;
  }
  if (!store.subscribers) {
    store.subscribers = clone(DEFAULT_SUBSCRIBERS);
    dirty = true;
  }
  if (!store.campaigns) {
    store.campaigns = clone(DEFAULT_CAMPAIGNS);
    dirty = true;
  }
  if (!store.cmsPublished) {
    store.cmsPublished = clone(DEFAULT_CMS_CONFIG);
    dirty = true;
  }
  if (!store.cmsDraft) {
    store.cmsDraft = clone(store.cmsPublished);
    dirty = true;
  }
  if (!store.designPublished) {
    store.designPublished = clone(DEFAULT_DESIGN_SYSTEM);
    dirty = true;
  }
  if (!store.designDraft) {
    store.designDraft = clone(store.designPublished);
    dirty = true;
  }
  if (!store.cmsVersions) {
    store.cmsVersions = [];
    dirty = true;
  }
  if (!store.cmsVersionCounter) {
    store.cmsVersionCounter = 1;
    dirty = true;
  }
  if (!store.notifications) {
    store.notifications = clone(DEFAULT_NOTIFICATIONS);
    dirty = true;
  }
  if (!store.notificationPrefs) {
    store.notificationPrefs = clone(DEFAULT_NOTIFICATION_PREFS);
    dirty = true;
  }
  if (!store.auditLogs) {
    store.auditLogs = clone(DEFAULT_AUDIT_LOGS);
    dirty = true;
  }
  if (!store.dashboardWidgets) {
    store.dashboardWidgets = clone(DEFAULT_DASHBOARD_WIDGETS);
    dirty = true;
  }
  // Seed sensible baseline costPrice on dishes lacking one so profit analytics work transparently
  for (const p of store.products) {
    if (p.costPrice === undefined) {
      p.costPrice = Number((p.price * 0.34).toFixed(2));
      dirty = true;
    }
  }
  if (store.settings.autoStockAvailability === undefined) {
    store.settings.autoStockAvailability = true;
    dirty = true;
  }
  if (store.settings.loyaltyPointsPerDollar === undefined) {
    store.settings.loyaltyPointsPerDollar = 2;
    dirty = true;
  }
  if (!store.settings.paymentMethods) {
    store.settings.paymentMethods = { card: true, applePay: true, payAtPickup: true };
    dirty = true;
  }

  return dirty;
}

export function getStore(): PersistedStore {
  if (memoryStore) return memoryStore;
  const sourcePath = fs.existsSync(STORE_PATH)
    ? STORE_PATH
    : IS_VERCEL && fs.existsSync(SEED_STORE_PATH)
      ? SEED_STORE_PATH
      : null;

  if (sourcePath) {
    try {
      const raw = fs.readFileSync(sourcePath, 'utf-8');
      const parsed = JSON.parse(raw) as PersistedStore;
      if (parsed && Array.isArray(parsed.products) && parsed.settings) {
        const migrated = hydrateStoreDefaults(parsed);
        memoryStore = parsed;
        if (migrated || sourcePath !== STORE_PATH) saveStore(memoryStore);
        return memoryStore;
      }
    } catch {
      // Fallback to fresh seed if corrupted
    }
  }
  memoryStore = createInitialStore();
  hydrateStoreDefaults(memoryStore);
  saveStore(memoryStore);
  return memoryStore;
}

export function saveStore(store: PersistedStore): void {
  memoryStore = store;
  try {
    ensureDirs();
    const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist store.json:', err);
  }
}
