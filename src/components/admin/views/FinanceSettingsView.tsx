import React, { useState } from 'react';
import {
  Download,
  FileBarChart,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  AdminAnalyticsPayload,
  AdminPermission,
  AdminRole,
  AdminUserProfile,
  AuditLogEntry,
  ExpenseRecord,
  NotificationPrefs,
  Order,
  RestaurantSettings,
} from '../../../types';
import { apiRequest, formatMoney } from '../../../lib/api';

interface FinanceSettingsViewProps {
  tab: string;
  token: string;
  analytics: AdminAnalyticsPayload | null;
  expenses: ExpenseRecord[];
  orders: Order[];
  settings: RestaurantSettings;
  staff: AdminUserProfile[];
  rolePermissions: Record<AdminRole, AdminPermission[]>;
  allPermissions: AdminPermission[];
  notificationPrefs: NotificationPrefs;
  auditLogs: AuditLogEntry[];
  onSettingsUpdated: (s: RestaurantSettings) => void;
  onRefresh: () => void;
  onExport: (kind: 'orders' | 'analytics' | 'expenses' | 'backup') => void;
  onNotify: (msg: string) => void;
}

const EDITABLE_ROLES: AdminRole[] = [
  'restaurant_manager',
  'order_manager',
  'kitchen_staff',
  'marketing_manager',
  'content_editor',
  'financial_manager',
];

export const FinanceSettingsView: React.FC<FinanceSettingsViewProps> = ({
  tab,
  token,
  analytics,
  expenses,
  orders,
  settings,
  staff,
  rolePermissions,
  allPermissions,
  notificationPrefs,
  auditLogs,
  onSettingsUpdated,
  onRefresh,
  onExport,
  onNotify,
}) => {
  const [newExp, setNewExp] = useState({
    title: '',
    category: 'Ingredients' as ExpenseRecord['category'],
    amount: 120,
    date: new Date().toISOString().slice(0, 10),
    vendor: '',
  });
  const [settingsDraft, setSettingsDraft] = useState<RestaurantSettings>(settings);
  const [prefsDraft, setPrefsDraft] = useState<NotificationPrefs>(notificationPrefs);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    password: '',
    role: 'restaurant_manager' as AdminRole,
  });

  const sym = settings.currencySymbol;
  const s = analytics?.summary;
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  // Reports Center
  if (tab === 'reports') {
    return (
      <div className="space-y-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <FileBarChart className="h-5 w-5 text-teal-600" />
          Reports &amp; Exports Hub
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            ['Orders Ledger CSV', 'All orders, discounts, tax & fulfillment status.', 'orders'],
            ['Analytics Summary CSV', 'Daily revenue, expenses, cash flow & order count.', 'analytics'],
            ['Operating Expenses CSV', 'All recorded vendor & payroll expenses.', 'expenses'],
            ['Full Database Backup JSON', 'Sanitized snapshot of CMS, design, menu & records.', 'backup'],
          ].map(([title, desc, kind]) => (
            <div key={kind} className={cardCls}>
              <h3 className="text-sm font-semibold">{title}</h3>
              <p className="mt-1.5 text-xs text-neutral-500">{desc}</p>
              <button
                type="button"
                onClick={() => onExport(kind as 'orders' | 'analytics' | 'expenses' | 'backup')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white dark:bg-teal-600 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-medium dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
        >
          <Printer className="h-4 w-4" /> Print Executive Summary
        </button>
      </div>
    );
  }

  // Activity / Audit Logs
  if (tab === 'activity_logs') {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Audit &amp; Activity Logs ({auditLogs.length})</h2>
        <div className={cardCls}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">Actor</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Resource</th>
                  <th className="py-2">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 font-mono-tabular text-[11px] text-neutral-500 whitespace-nowrap">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="font-medium">{l.actorEmail}</span>
                      <span className="ml-1.5 text-[10px] text-neutral-400">({l.actorRole})</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-semibold dark:bg-neutral-800">
                        {l.action}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{l.resource}</td>
                    <td className="py-2.5 text-neutral-600 dark:text-neutral-300">{l.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Finance Views
  if (tab.startsWith('finance_')) {
    const addExpense = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await apiRequest('/api/admin/expenses', {
          method: 'POST',
          token,
          body: JSON.stringify({ ...newExp, amount: Number(newExp.amount) }),
        });
        setNewExp({ ...newExp, title: '', vendor: '' });
        onNotify('Expense recorded & reflected in P&L analytics');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save expense.');
      }
    };

    const deleteExpense = async (id: string) => {
      await apiRequest(`/api/admin/expenses/${id}`, { method: 'DELETE', token });
      onNotify('Expense deleted');
      onRefresh();
    };

    if (tab === 'finance_refunds') {
      const refunded = orders.filter((o) => o.paymentStatus === 'refunded');
      return (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Refunds Ledger ({refunded.length})</h2>
          <div className={cardCls}>
            {refunded.length === 0 ? (
              <p className="text-xs text-neutral-500">No refunded orders recorded.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                  <tr>
                    <th className="py-2 pr-3">Order #</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                  {refunded.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 pr-3 font-mono-tabular font-semibold">{o.orderNumber}</td>
                      <td className="py-3 pr-3">{o.customerName}</td>
                      <td className="py-3 pr-3 font-mono-tabular text-neutral-500">{o.updatedAt.slice(0, 10)}</td>
                      <td className="py-3 text-right font-mono-tabular font-semibold text-rose-600">
                        -{formatMoney(o.total, sym)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Financial Management &amp; Expenses</h2>
            <p className="text-xs text-neutral-500">Clearly separates Gross Revenue, Net Cash Flow, COGS, Expenses, and Estimated Profit.</p>
          </div>
          <button
            type="button"
            onClick={() => onExport('expenses')}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export Expenses CSV
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className={cardCls}>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Gross Revenue</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold">{formatMoney(s?.grossRevenue || 0, sym)}</p>
          </div>
          <div className={cardCls}>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Taxes Collected</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold">{formatMoney(s?.taxes || 0, sym)}</p>
          </div>
          <div className={cardCls}>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Recorded Expenses</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-rose-600">{formatMoney(s?.expenses || 0, sym)}</p>
          </div>
          <div className={cardCls}>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500">Est. Net Profit</p>
            <p className="mt-1 font-mono-tabular text-xl font-semibold text-teal-600">{formatMoney(s?.estimatedProfit || 0, sym)}</p>
          </div>
        </div>

        <form onSubmit={addExpense} className={`${cardCls} grid grid-cols-1 gap-3 sm:grid-cols-6 items-end`}>
          <input
            required
            placeholder="Expense description"
            value={newExp.title}
            onChange={(e) => setNewExp((x) => ({ ...x, title: e.target.value }))}
            className="sm:col-span-2 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <select
            value={newExp.category}
            onChange={(e) => setNewExp((x) => ({ ...x, category: e.target.value as ExpenseRecord['category'] }))}
            className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
          >
            <option>Ingredients</option>
            <option>Payroll</option>
            <option>Rent &amp; Utilities</option>
            <option>Tea &amp; Wine</option>
            <option>Packaging</option>
            <option>Marketing</option>
            <option>Equipment</option>
            <option>Other</option>
          </select>
          <input
            required
            placeholder="Vendor"
            value={newExp.vendor}
            onChange={(e) => setNewExp((x) => ({ ...x, vendor: e.target.value }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            type="number"
            step="0.01"
            min={0.01}
            value={newExp.amount}
            onChange={(e) => setNewExp((x) => ({ ...x, amount: Number(e.target.value) }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-full bg-neutral-900 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Log
          </button>
        </form>

        <div className={cardCls}>
          <h3 className="mb-3 text-sm font-semibold">Operating Expenses ({expenses.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Title</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Vendor</th>
                  <th className="py-2 pr-3 text-right">Amount</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="py-2.5 pr-3 font-mono-tabular text-neutral-500">{e.date}</td>
                    <td className="py-2.5 pr-3 font-medium">{e.title}</td>
                    <td className="py-2.5 pr-3">{e.category}</td>
                    <td className="py-2.5 pr-3 text-neutral-500">{e.vendor}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-tabular font-semibold">{formatMoney(e.amount, sym)}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteExpense(e.id)}
                        className="text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Staff Users & Granular RBAC Permissions Matrix
  if (tab === 'settings_users') {
    const inviteStaff = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await apiRequest('/api/admin/staff', {
          method: 'POST',
          token,
          body: JSON.stringify(newStaff),
        });
        setNewStaff({ name: '', email: '', password: '', role: 'restaurant_manager' });
        onNotify('Staff account created');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to invite staff.');
      }
    };

    const togglePerm = async (role: AdminRole, perm: AdminPermission) => {
      const current = rolePermissions[role] || [];
      const next = current.includes(perm)
        ? current.filter((p) => p !== perm)
        : [...current, perm];
      try {
        await apiRequest('/api/admin/roles', {
          method: 'PUT',
          token,
          body: JSON.stringify({ role, permissions: next }),
        });
        onNotify(`Updated ${role.replace(/_/g, ' ')} permissions`);
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Permission update failed.');
      }
    };

    return (
      <div className="space-y-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <ShieldCheck className="h-5 w-5 text-teal-600" />
          Admin Users &amp; Role Permissions (RBAC)
        </h2>

        <form onSubmit={inviteStaff} className={`${cardCls} grid grid-cols-1 gap-3 sm:grid-cols-5 items-end`}>
          <input
            required
            placeholder="Full Name"
            value={newStaff.name}
            onChange={(e) => setNewStaff((x) => ({ ...x, name: e.target.value }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            required
            type="email"
            placeholder="staff@suyandining.com"
            value={newStaff.email}
            onChange={(e) => setNewStaff((x) => ({ ...x, email: e.target.value }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            required
            type="password"
            placeholder="Temp password (8+ chars)"
            value={newStaff.password}
            onChange={(e) => setNewStaff((x) => ({ ...x, password: e.target.value }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <select
            value={newStaff.role}
            onChange={(e) => setNewStaff((x) => ({ ...x, role: e.target.value as AdminRole }))}
            className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs capitalize dark:border-neutral-700 dark:bg-[#14191c]"
          >
            {EDITABLE_ROLES.map((r) => (
              <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
            ))}
            <option value="super_admin">super admin</option>
          </select>
          <button
            type="submit"
            className="rounded-full bg-neutral-900 py-2 text-xs font-semibold text-white dark:bg-teal-600 cursor-pointer"
          >
            + Add Staff User
          </button>
        </form>

        <div className={cardCls}>
          <h3 className="mb-3 text-sm font-semibold">Staff Accounts ({staff.length})</h3>
          {staff.length === 0 ? (
            <p className="text-xs text-neutral-500">No additional staff accounts created yet. Only the root Super Admin passcode is active.</p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
              {staff.map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-medium">{m.name} ({m.email})</p>
                    <p className="text-[11px] text-neutral-500 capitalize">Role: {m.role.replace(/_/g, ' ')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/admin/staff/${m.id}`, {
                          method: 'PATCH',
                          token,
                          body: JSON.stringify({ active: !m.active }),
                        });
                        onRefresh();
                      }}
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold cursor-pointer ${
                        m.active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {m.active ? 'Active' : 'Disabled'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/admin/staff/${m.id}`, { method: 'DELETE', token });
                        onRefresh();
                      }}
                      className="text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Role Permission Matrix */}
        <div className={cardCls}>
          <h3 className="mb-3 text-sm font-semibold">Granular Permission Matrix (Enforced Server-Side)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Permission</th>
                  {EDITABLE_ROLES.map((r) => (
                    <th key={r} className="py-2 px-2 text-center capitalize whitespace-nowrap">
                      {r.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {allPermissions.map((perm) => (
                  <tr key={perm}>
                    <td className="py-2 pr-3 font-mono-tabular">{perm}</td>
                    {EDITABLE_ROLES.map((r) => {
                      const has = (rolePermissions[r] || []).includes(perm);
                      return (
                        <td key={r} className="py-2 text-center">
                          <input
                            type="checkbox"
                            checked={has}
                            onChange={() => togglePerm(r, perm)}
                            className="cursor-pointer accent-teal-600"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Notification Preferences
  if (tab === 'settings_notifications') {
    const savePrefs = async () => {
      try {
        await apiRequest('/api/admin/notification-prefs', {
          method: 'PUT',
          token,
          body: JSON.stringify(prefsDraft),
        });
        onNotify('Notification preferences saved');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save preferences.');
      }
    };
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Notification Rules &amp; Alerts</h2>
        <div className={`${cardCls} max-w-xl space-y-3 text-xs`}>
          {(Object.keys(prefsDraft) as (keyof NotificationPrefs)[]).map((k) => (
            <label key={k} className="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0 dark:border-neutral-800">
              <span className="capitalize font-medium">{k.replace(/([A-Z])/g, ' $1')}</span>
              <input
                type="checkbox"
                checked={prefsDraft[k]}
                onChange={(e) => setPrefsDraft({ ...prefsDraft, [k]: e.target.checked })}
                className="accent-teal-600"
              />
            </label>
          ))}
          <button
            type="button"
            onClick={savePrefs}
            className="mt-4 rounded-full bg-neutral-900 px-6 py-2 text-xs font-semibold text-white dark:bg-teal-600 cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    );
  }

  // Security & Backup
  if (tab === 'settings_security') {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Security Posture &amp; Database Backup</h2>
        <div className={`${cardCls} max-w-2xl space-y-4 text-xs`}>
          <p className="text-neutral-600 dark:text-neutral-300">
            Authentication tokens are HMAC-signed and held strictly in memory (never localStorage). Passwords and passcodes use scrypt with per-record random salts. All sensitive routes enforce server-side RBAC checks and audit logging.
          </p>
          <button
            type="button"
            onClick={() => onExport('backup')}
            className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-2.5 text-xs font-semibold text-white dark:bg-teal-600 cursor-pointer"
          >
            <Download className="h-4 w-4" /> Download Sanitized Database Backup (.json)
          </button>
        </div>
      </div>
    );
  }

  // General, Restaurant Info, Delivery & Payments Settings
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await apiRequest<RestaurantSettings>('/api/admin/settings', {
        method: 'PUT',
        token,
        body: JSON.stringify(settingsDraft),
      });
      onSettingsUpdated(updated);
      onNotify('Restaurant settings saved & live');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Restaurant &amp; System Configuration</h2>
      <form onSubmit={saveSettings} className={`${cardCls} max-w-3xl space-y-4`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs text-neutral-500">Restaurant Name</label>
            <input
              value={settingsDraft.name}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, name: e.target.value })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500">Chinese Name</label>
            <input
              value={settingsDraft.chineseName}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, chineseName: e.target.value })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500">Contact Email</label>
            <input
              value={settingsDraft.email}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500">Phone</label>
            <input
              value={settingsDraft.phone}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500">Tax Rate (e.g. 0.08625)</label>
            <input
              type="number"
              step="0.0001"
              value={settingsDraft.taxRate}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, taxRate: Number(e.target.value) })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500">Delivery Fee ({sym})</label>
            <input
              type="number"
              step="0.5"
              value={settingsDraft.deliveryFee}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, deliveryFee: Number(e.target.value) })}
              className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-5 text-xs pt-2">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={settingsDraft.deliveryEnabled}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, deliveryEnabled: e.target.checked })}
            />
            Delivery Enabled
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={settingsDraft.pickupEnabled}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, pickupEnabled: e.target.checked })}
            />
            Pickup Enabled
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={settingsDraft.reservationsEnabled}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, reservationsEnabled: e.target.checked })}
            />
            Reservations Enabled
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(settingsDraft.autoStockAvailability)}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, autoStockAvailability: e.target.checked })}
            />
            Auto-Pause Dishes When Stock Hits 0
          </label>
        </div>
        <button
          type="submit"
          className="rounded-full bg-neutral-900 px-6 py-2.5 text-xs font-semibold text-white dark:bg-teal-600 cursor-pointer"
        >
          Save Configuration
        </button>
      </form>
    </div>
  );
};
