import React, { useEffect, useState } from 'react';
import {
  ChefHat,
  Clock,
  Download,
  Flame,
  Plus,
  Search,
  Trash2,
  Truck,
} from 'lucide-react';
import type {
  DiningTable,
  Order,
  OrderStatus,
  Reservation,
  RestaurantSettings,
} from '../../../types';
import { apiRequest, formatMoney } from '../../../lib/api';

interface OperationsViewProps {
  tab: string;
  token: string;
  orders: Order[];
  reservations: Reservation[];
  tables: DiningTable[];
  settings: RestaurantSettings;
  onRefresh: () => void;
  onExportOrders: () => void;
  onNotify: (msg: string) => void;
}

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  preparing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  ready: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
  out_for_delivery: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
};

export const OperationsView: React.FC<OperationsViewProps> = ({
  tab,
  token,
  orders,
  reservations,
  tables,
  settings,
  onRefresh,
  onExportOrders,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [nowMs, setNowMs] = useState(Date.now());
  const [newTable, setNewTable] = useState({ number: '', zone: 'Main Room' as DiningTable['zone'], capacity: 4 });
  const [driverInputs, setDriverInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (tab !== 'kitchen') return;
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [tab]);

  const sym = settings.currencySymbol;
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  const patchOrder = async (id: string, body: Record<string, unknown>, msg: string) => {
    try {
      await apiRequest(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(body),
      });
      onNotify(msg);
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const patchTable = async (id: string, status: DiningTable['status']) => {
    try {
      await apiRequest(`/api/admin/tables/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      onNotify(`Table updated to ${status}`);
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update table.');
    }
  };

  const createTable = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/tables', {
        method: 'POST',
        token,
        body: JSON.stringify(newTable),
      });
      setNewTable({ number: '', zone: 'Main Room', capacity: 4 });
      onNotify('Table added');
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create table.');
    }
  };

  const deleteTable = async (id: string) => {
    try {
      await apiRequest(`/api/admin/tables/${id}`, { method: 'DELETE', token });
      onNotify('Table removed');
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete table.');
    }
  };

  const patchReservation = async (id: string, body: Record<string, unknown>) => {
    try {
      await apiRequest(`/api/admin/reservations/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(body),
      });
      onNotify('Reservation updated');
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const formatElapsed = (iso: string) => {
    const secs = Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 1000));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  // Dedicated Kitchen Display System (KDS)
  if (tab === 'kitchen') {
    const kdsOrders = orders.filter((o) => ['pending', 'preparing', 'ready'].includes(o.status));
    const columns: { status: OrderStatus; title: string; next?: OrderStatus; btn?: string }[] = [
      { status: 'pending', title: 'Incoming Tickets', next: 'preparing', btn: 'Start Preparing' },
      { status: 'preparing', title: 'On The Line', next: 'ready', btn: 'Mark Ready' },
      { status: 'ready', title: 'Pass / Ready', next: 'completed', btn: 'Complete Order' },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <ChefHat className="h-5 w-5 text-teal-600" />
              Kitchen Display System (Live KDS)
            </h2>
            <p className="text-xs text-neutral-500">
              Live elapsed prep timers, priority indicators, and one-tap ticket advancement.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-medium text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Clock className="h-3.5 w-3.5" />
            {kdsOrders.length} active ticket{kdsOrders.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {columns.map((col) => {
            const list = kdsOrders
              .filter((o) => o.status === col.status)
              .sort((a, b) => (a.priority === 'rush' ? -1 : b.priority === 'rush' ? 1 : 0));
            return (
              <div
                key={col.status}
                className="rounded-[24px] border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-[#101417]"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                    {col.title}
                  </h3>
                  <span className="rounded-full bg-neutral-200 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold dark:bg-neutral-800">
                    {list.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {list.length === 0 ? (
                    <div className="rounded-[16px] border border-dashed border-neutral-300 py-10 text-center text-xs text-neutral-400 dark:border-neutral-700">
                      Queue clear
                    </div>
                  ) : (
                    list.map((o) => (
                      <div
                        key={o.id}
                        className={`rounded-[18px] border bg-white p-4 dark:bg-[#151a1e] ${
                          o.priority === 'rush'
                            ? 'border-rose-400 shadow-sm'
                            : 'border-neutral-200 dark:border-neutral-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono-tabular text-sm font-bold">{o.orderNumber}</p>
                            <p className="text-[11px] text-neutral-500">
                              {o.customerName} · {o.fulfillmentType}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold dark:bg-neutral-800">
                              <Clock className="h-3 w-3" />
                              {formatElapsed(o.prepStartedAt || o.createdAt)}
                            </span>
                            {o.priority === 'rush' && (
                              <p className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-bold uppercase text-rose-600">
                                <Flame className="h-3 w-3" /> Rush
                              </p>
                            )}
                          </div>
                        </div>

                        <ul className="mt-3 space-y-1.5 border-y border-neutral-100 py-2.5 text-xs dark:border-neutral-800">
                          {o.items.map((it, idx) => (
                            <li key={idx}>
                              <span className="font-mono-tabular font-bold">{it.quantity}×</span>{' '}
                              <span className="font-medium">{it.name}</span>
                              {it.note && (
                                <p className="mt-0.5 text-[11px] text-amber-600">Note: {it.note}</p>
                              )}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              patchOrder(
                                o.id,
                                { priority: o.priority === 'rush' ? 'normal' : 'rush' },
                                'Priority updated'
                              )
                            }
                            className="rounded-full border border-neutral-200 px-3 py-1.5 text-[11px] font-medium hover:bg-neutral-100 dark:border-neutral-700 cursor-pointer"
                          >
                            {o.priority === 'rush' ? 'Normal' : 'Mark Rush'}
                          </button>
                          {col.next && (
                            <button
                              type="button"
                              onClick={() => patchOrder(o.id, { status: col.next }, `Order moved to ${col.next}`)}
                              className="flex-1 rounded-full bg-neutral-900 py-1.5 text-[11px] font-semibold text-white hover:bg-neutral-800 dark:bg-teal-600 cursor-pointer"
                            >
                              {col.btn}
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Delivery Management
  if (tab === 'delivery') {
    const deliveryOrders = orders.filter((o) => o.fulfillmentType === 'delivery');
    return (
      <div className="space-y-6">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Truck className="h-5 w-5 text-indigo-600" />
            Delivery Dispatch &amp; Couriers
          </h2>
          <p className="text-xs text-neutral-500">Assign drivers and track live delivery fulfillment.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {deliveryOrders.map((o) => (
            <div key={o.id} className={cardCls}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono-tabular font-semibold">{o.orderNumber} · {o.customerName}</p>
                  <p className="text-xs text-neutral-500">{o.deliveryAddress || 'Address on file'}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${STATUS_STYLE[o.status] || ''}`}>
                  {o.status.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={driverInputs[o.id] ?? o.assignedDriver ?? ''}
                  onChange={(e) => setDriverInputs((prev) => ({ ...prev, [o.id]: e.target.value }))}
                  placeholder="Courier name..."
                  className="flex-1 min-w-[140px] rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs dark:border-neutral-700 dark:bg-transparent"
                />
                <button
                  type="button"
                  onClick={() =>
                    patchOrder(
                      o.id,
                      {
                        assignedDriver: driverInputs[o.id] ?? o.assignedDriver ?? '',
                        status: o.status === 'ready' ? 'out_for_delivery' : o.status,
                      },
                      'Courier assigned'
                    )
                  }
                  className="rounded-full bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
                >
                  Assign &amp; Dispatch
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Table Management
  if (tab === 'tables') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Dining Room Floor &amp; Table Management</h2>
            <p className="text-xs text-neutral-500">Live capacity tracking across all 4 zones.</p>
          </div>
        </div>

        <form onSubmit={createTable} className={`${cardCls} flex flex-wrap items-end gap-3`}>
          <div>
            <label className="text-[11px] font-medium text-neutral-500">Table #</label>
            <input
              required
              value={newTable.number}
              onChange={(e) => setNewTable((t) => ({ ...t, number: e.target.value }))}
              placeholder="C-05"
              className="mt-1 block w-28 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-neutral-500">Zone</label>
            <select
              value={newTable.zone}
              onChange={(e) => setNewTable((t) => ({ ...t, zone: e.target.value as DiningTable['zone'] }))}
              className="mt-1 block rounded-full border border-neutral-200 bg-transparent px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
            >
              <option>Main Room</option>
              <option>Bamboo Courtyard</option>
              <option>Tea Counter</option>
              <option>Private Salon</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-neutral-500">Seats</label>
            <input
              type="number"
              min={1}
              max={24}
              value={newTable.capacity}
              onChange={(e) => setNewTable((t) => ({ ...t, capacity: Number(e.target.value) }))}
              className="mt-1 block w-20 rounded-full border border-neutral-200 px-3 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-5 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Table
          </button>
        </form>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tables.map((t) => (
            <div key={t.id} className={cardCls}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono-tabular text-lg font-bold">{t.number}</p>
                  <p className="text-xs text-neutral-500">{t.zone} · {t.capacity} seats</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTable(t.id)}
                  className="text-neutral-400 hover:text-rose-500 cursor-pointer"
                  aria-label="Delete table"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(['available', 'reserved', 'occupied'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => patchTable(t.id, st)}
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize cursor-pointer ${
                      t.status === st
                        ? st === 'available'
                          ? 'bg-emerald-600 text-white'
                          : st === 'reserved'
                          ? 'bg-amber-500 text-white'
                          : 'bg-rose-600 text-white'
                        : 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Reservations
  if (tab === 'reservations') {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Table Reservations ({reservations.length})</h2>
        <div className={cardCls}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Guest</th>
                  <th className="py-2 pr-3">Date &amp; Time</th>
                  <th className="py-2 pr-3">Party</th>
                  <th className="py-2 pr-3">Table</th>
                  <th className="py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {reservations.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-3 font-mono-tabular font-semibold">{r.confirmationCode}</td>
                    <td className="py-3 pr-3">
                      <p className="font-medium">{r.guestName}</p>
                      <p className="text-[11px] text-neutral-500">{r.guestPhone}</p>
                    </td>
                    <td className="py-3 pr-3 font-mono-tabular">{r.date} · {r.time}</td>
                    <td className="py-3 pr-3">{r.guests} guests ({r.zonePreference})</td>
                    <td className="py-3 pr-3">
                      <select
                        value={r.tableId || ''}
                        onChange={(e) => patchReservation(r.id, { tableId: e.target.value })}
                        className="rounded-full border border-neutral-200 bg-transparent px-2.5 py-1 text-[11px] dark:border-neutral-700 dark:bg-[#14191c]"
                      >
                        <option value="">Unassigned</option>
                        {tables.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.number} ({t.zone})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={r.status}
                        onChange={(e) => patchReservation(r.id, { status: e.target.value })}
                        className="rounded-full border border-neutral-200 bg-transparent px-2.5 py-1 text-[11px] capitalize dark:border-neutral-700 dark:bg-[#14191c]"
                      >
                        <option value="confirmed">confirmed</option>
                        <option value="seated">seated</option>
                        <option value="completed">completed</option>
                        <option value="cancelled">cancelled</option>
                      </select>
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

  // Live Orders / All Orders / Order History
  const filtered = orders.filter((o) => {
    if (tab === 'live_orders' && !['pending', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)) {
      return false;
    }
    if (tab === 'order_history' && !['completed', 'cancelled'].includes(o.status)) {
      return false;
    }
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">
            {tab === 'live_orders' ? 'Live Active Orders' : tab === 'order_history' ? 'Order History' : 'All Orders'} ({filtered.length})
          </h2>
          <p className="text-xs text-neutral-500">Manage status, payment state, priority, and refunds.</p>
        </div>
        <button
          type="button"
          onClick={onExportOrders}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-[#14191c] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order # or customer..."
            className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-4 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
          />
        </div>
        {['all', 'pending', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-medium capitalize cursor-pointer ${
              statusFilter === s
                ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                : 'border border-neutral-200 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-[#14191c]'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className={cardCls}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
              <tr>
                <th className="py-2 pr-3">Order #</th>
                <th className="py-2 pr-3">Customer</th>
                <th className="py-2 pr-3">Items</th>
                <th className="py-2 pr-3">Total</th>
                <th className="py-2 pr-3">Payment</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-3 font-mono-tabular font-semibold">{o.orderNumber}</td>
                  <td className="py-3 pr-3">
                    <p className="font-medium">{o.customerName}</p>
                    <p className="text-[11px] text-neutral-500">{o.fulfillmentType}</p>
                  </td>
                  <td className="py-3 pr-3 max-w-[200px] truncate">
                    {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </td>
                  <td className="py-3 pr-3 font-mono-tabular font-semibold">{formatMoney(o.total, sym)}</td>
                  <td className="py-3 pr-3">
                    <select
                      value={o.paymentStatus}
                      onChange={(e) => patchOrder(o.id, { paymentStatus: e.target.value }, 'Payment status updated')}
                      className="rounded-full border border-neutral-200 bg-transparent px-2.5 py-1 text-[11px] capitalize dark:border-neutral-700 dark:bg-[#14191c]"
                    >
                      <option value="paid">paid</option>
                      <option value="pending">pending</option>
                      <option value="refunded">refunded</option>
                    </select>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      value={o.status}
                      onChange={(e) => patchOrder(o.id, { status: e.target.value }, 'Order status updated')}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize border-0 ${STATUS_STYLE[o.status] || ''}`}
                    >
                      <option value="pending">pending</option>
                      <option value="preparing">preparing</option>
                      <option value="ready">ready</option>
                      <option value="out_for_delivery">out for delivery</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 text-right">
                    {o.paymentStatus !== 'refunded' && (
                      <button
                        type="button"
                        onClick={() =>
                          patchOrder(o.id, { paymentStatus: 'refunded', status: 'cancelled' }, 'Refund issued')
                        }
                        className="rounded-full border border-rose-200 px-2.5 py-1 text-[10px] font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 cursor-pointer"
                      >
                        Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
