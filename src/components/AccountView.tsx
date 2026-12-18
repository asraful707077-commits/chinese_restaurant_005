import React, { useEffect, useState } from 'react';
import { Heart, LogOut, MapPin, Plus, Trash2 } from 'lucide-react';
import { apiRequest, formatMoney } from '../lib/api';
import type { Order, Product, Reservation, RestaurantSettings, UserProfile } from '../types';
import { DishVisual } from './DishVisual';

interface AccountViewProps {
  settings: RestaurantSettings;
  products: Product[];
  user: UserProfile | null;
  token: string | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onLogout: () => void;
  onUserUpdated: (user: UserProfile) => void;
  onSelectDish: (dish: Product) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  settings,
  products,
  user,
  token,
  onAuthenticated,
  onLogout,
  onUserUpdated,
  onSelectDish,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<'orders' | 'reservations' | 'favorites' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  const [newAddr, setNewAddr] = useState({ label: 'Home', street: '', apartment: '', city: 'San Francisco', postalCode: '' });

  useEffect(() => {
    if (!token || !user) return;
    setProfileName(user.name);
    setProfilePhone(user.phone);
    apiRequest<{ user: UserProfile; orders: Order[]; reservations: Reservation[] }>('/api/account/me', { token })
      .then((res) => {
        setOrders(res.orders);
        setReservations(res.reservations);
        onUserUpdated(res.user);
      })
      .catch(() => {
        // Session expired
      });
  }, [token]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = authMode === 'login' ? { email, password } : { name, email, phone, password };
      const res = await apiRequest<{ token: string; user: UserProfile }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setProfileMsg('');
    const updated = await apiRequest<UserProfile>('/api/account/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify({ name: profileName, phone: profilePhone }),
    });
    onUserUpdated(updated);
    setProfileMsg('Profile saved.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const updated = await apiRequest<UserProfile>('/api/account/addresses', {
      method: 'POST',
      token,
      body: JSON.stringify(newAddr),
    });
    onUserUpdated(updated);
    setNewAddr({ label: 'Home', street: '', apartment: '', city: 'San Francisco', postalCode: '' });
  };

  const handleDeleteAddress = async (id: string) => {
    if (!token) return;
    const updated = await apiRequest<UserProfile>(`/api/account/addresses/${id}`, {
      method: 'DELETE',
      token,
    });
    onUserUpdated(updated);
  };

  const handleToggleFav = async (productId: string) => {
    if (!token) return;
    const updated = await apiRequest<UserProfile>(`/api/account/favorites/${productId}`, {
      method: 'POST',
      token,
    });
    onUserUpdated(updated);
  };

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-lg px-5 pt-32 pb-28 sm:px-8">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)]">
          Guest Profile
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-[var(--ink-primary)]">
          {authMode === 'register' ? 'Create your dining profile' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Save favorite dishes, delivery addresses, reservation history, and past receipts.
        </p>

        <div className="mt-7 grid grid-cols-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
          {(['register', 'login'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setAuthMode(mode);
                setAuthError('');
              }}
              className={`rounded-full py-2 text-xs font-medium cursor-pointer transition-colors ${
                authMode === mode
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {mode === 'register' ? 'Register' : 'Sign In'}
            </button>
          ))}
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
          {authMode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">Full name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone number</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <input
              required
              type="password"
              minLength={authMode === 'register' ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          {authError && <p className="text-xs text-rose-600 dark:text-rose-400">{authError}</p>}

          <button
            type="submit"
            disabled={authBusy}
            className="w-full rounded-full bg-[var(--accent-primary)] py-3.5 text-sm font-medium text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {authBusy ? 'Please wait...' : authMode === 'register' ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  const favDishes = products.filter((p) => user.favoriteIds.includes(p.id));

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-28 pb-24 sm:px-8 lg:pt-32">
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[var(--ink-muted)]">Guest Profile · {user.email}</p>
          <h1 className="mt-1 font-display text-4xl font-normal text-[var(--ink-primary)]">
            {user.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 self-start border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-6 border-b border-[var(--border-hairline)] overflow-x-auto">
        {[
          { id: 'orders' as const, label: `Orders (${orders.length})` },
          { id: 'reservations' as const, label: `Reservations (${reservations.length})` },
          { id: 'favorites' as const, label: `Saved Dishes (${favDishes.length})` },
          { id: 'profile' as const, label: 'Profile & Addresses' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pb-3 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              tab === t.id
                ? 'border-[var(--accent-primary)] text-[var(--ink-primary)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'orders' && (
          orders.length === 0 ? (
            <p className="py-12 text-sm text-[var(--ink-muted)]">No online orders yet.</p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {orders.map((ord) => (
                <div key={ord.id} className="py-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                      <span className="font-mono-tabular font-medium text-[var(--ink-primary)]">{ord.orderNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(ord.createdAt).toLocaleDateString()}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{ord.fulfillmentType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize text-[var(--accent-primary)]">{ord.status.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                      {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-sm font-medium">
                    {formatMoney(ord.total, settings.currencySymbol)}
                  </span>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'reservations' && (
          reservations.length === 0 ? (
            <p className="py-12 text-sm text-[var(--ink-muted)]">No reservations yet.</p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {reservations.map((r) => (
                <div key={r.id} className="py-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-mono-tabular text-xs text-[var(--accent-primary)]">{r.confirmationCode} · {r.status}</p>
                    <p className="mt-1 font-display text-xl">
                      {r.date} at {r.time} · {r.guests} guests
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">{r.zonePreference}</p>
                  </div>
                  {r.occasion && <span className="text-xs text-[var(--ink-secondary)]">{r.occasion}</span>}
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'favorites' && (
          favDishes.length === 0 ? (
            <p className="py-12 text-sm text-[var(--ink-muted)]">No saved dishes yet. Tap the heart icon on any menu dish.</p>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {favDishes.map((dish) => (
                <div key={dish.id} className="group border-b border-[var(--border-hairline)] pb-5">
                  <button
                    type="button"
                    onClick={() => onSelectDish(dish)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <DishVisual dish={dish} aspectClass="aspect-[4/3]" />
                  </button>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-display text-xl">{dish.name}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleFav(dish.id)}
                      className="text-[var(--accent-primary)] cursor-pointer"
                      aria-label="Remove favorite"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                  <p className="mt-1 font-mono-tabular text-xs text-[var(--ink-muted)]">
                    {formatMoney(dish.price, settings.currencySymbol)}
                  </p>
                </div>
              ))}
            </div>
          )
        )}

        {tab === 'profile' && (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <h2 className="font-display text-2xl font-medium">Personal Details</h2>
              <div>
                <label className="block text-xs font-medium mb-1">Full name</label>
                <input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone</label>
                <input
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-medium text-[var(--accent-on-primary)] cursor-pointer"
              >
                Save Changes
              </button>
              {profileMsg && <p className="text-xs text-[var(--accent-primary)]">{profileMsg}</p>}
            </form>

            <div>
              <h2 className="font-display text-2xl font-medium">Saved Addresses</h2>
              <div className="mt-4 space-y-3">
                {user.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-start justify-between border border-[var(--border-hairline)] p-3.5 text-xs"
                  >
                    <div className="flex gap-2.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
                      <div>
                        <p className="font-medium text-[var(--ink-primary)]">{addr.label}</p>
                        <p className="text-[var(--ink-secondary)]">
                          {addr.street} {addr.apartment} · {addr.city}, {addr.postalCode}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-[var(--ink-muted)] hover:text-rose-500 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-4">
                <input
                  required
                  placeholder="Label (Home, Office)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
                  className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Postal code"
                  value={newAddr.postalCode}
                  onChange={(e) => setNewAddr((p) => ({ ...p, postalCode: e.target.value }))}
                  className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                />
                <input
                  required
                  placeholder="Street address"
                  value={newAddr.street}
                  onChange={(e) => setNewAddr((p) => ({ ...p, street: e.target.value }))}
                  className="col-span-2 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="col-span-2 inline-flex items-center justify-center gap-1.5 border border-[var(--border-strong)] py-2 text-xs font-medium hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Address</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
