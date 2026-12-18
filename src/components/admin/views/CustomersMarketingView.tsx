import React, { useState } from 'react';
import {
  Check,
  Mail,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  BannerPromo,
  Campaign,
  Coupon,
  CustomerReview,
  NewsletterSubscriber,
  RestaurantSettings,
  UserProfile,
} from '../../../types';
import { apiRequest, formatMoney } from '../../../lib/api';

interface AdminCustomerRow extends UserProfile {
  orderCount: number;
  totalSpent: number;
}

interface CustomersMarketingViewProps {
  tab: string;
  token: string;
  customers: AdminCustomerRow[];
  reviews: CustomerReview[];
  coupons: Coupon[];
  banners: BannerPromo[];
  campaigns: Campaign[];
  subscribers: NewsletterSubscriber[];
  settings: RestaurantSettings;
  onRefresh: () => void;
  onNotify: (msg: string) => void;
}

export const CustomersMarketingView: React.FC<CustomersMarketingViewProps> = ({
  tab,
  token,
  customers,
  reviews,
  coupons,
  banners,
  campaigns,
  subscribers,
  settings,
  onRefresh,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percent' as 'percent' | 'fixed',
    value: 15,
    minOrder: 40,
    expiresAt: '2027-06-30',
  });
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    channel: 'Homepage' as Campaign['channel'],
    couponCode: '',
    audience: 'All online guests',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '2027-03-31',
    budget: 250,
  });
  const [bannerDraft, setBannerDraft] = useState<BannerPromo | null>(banners[0] || null);
  const [loyaltyRate, setLoyaltyRate] = useState(settings.loyaltyPointsPerDollar ?? 2);

  const sym = settings.currencySymbol;
  const cardCls =
    'rounded-[22px] border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#14191c]';

  // Customer Directory & Segmentation
  if (tab === 'customers' || tab === 'customer_segments') {
    const filtered = customers.filter((c) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
    });
    const segments = [
      { label: 'VIP Guests ($250+)', list: customers.filter((c) => c.totalSpent >= 250) },
      { label: 'Returning (2+ orders)', list: customers.filter((c) => c.orderCount >= 2 && c.totalSpent < 250) },
      { label: 'New / First-Time', list: customers.filter((c) => c.orderCount <= 1) },
    ];

    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">
          {tab === 'customer_segments' ? 'Customer Segmentation' : `Customer Directory (${filtered.length})`}
        </h2>

        {tab === 'customer_segments' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {segments.map((seg) => (
              <div key={seg.label} className={cardCls}>
                <p className="text-xs font-medium text-neutral-500">{seg.label}</p>
                <p className="mt-2 font-mono-tabular text-3xl font-semibold">{seg.list.length}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  Total value:{' '}
                  {formatMoney(seg.list.reduce((s, c) => s + c.totalSpent, 0), sym)}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guests..."
            className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-4 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
          />
        </div>

        <div className={cardCls}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Guest</th>
                  <th className="py-2 pr-3">Phone</th>
                  <th className="py-2 pr-3">Orders</th>
                  <th className="py-2 pr-3">Lifetime Spend</th>
                  <th className="py-2 pr-3">Loyalty Pts</th>
                  <th className="py-2 text-right">Segment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {filtered.map((c) => {
                  const seg = c.totalSpent >= 250 ? 'VIP' : c.orderCount >= 2 ? 'Returning' : 'New';
                  return (
                    <tr key={c.id}>
                      <td className="py-3 pr-3">
                        <p className="font-medium">{c.name}</p>
                        <p className="text-[11px] text-neutral-500">{c.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-neutral-500">{c.phone}</td>
                      <td className="py-3 pr-3 font-mono-tabular">{c.orderCount}</td>
                      <td className="py-3 pr-3 font-mono-tabular font-semibold">{formatMoney(c.totalSpent, sym)}</td>
                      <td className="py-3 pr-3 font-mono-tabular text-teal-600">
                        {Math.floor(c.totalSpent * (settings.loyaltyPointsPerDollar ?? 2))} pts
                      </td>
                      <td className="py-3 text-right">
                        <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-semibold dark:bg-neutral-800">
                          {seg}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Reviews & Feedback Moderation
  if (tab === 'reviews') {
    const moderate = async (id: string, status: CustomerReview['status']) => {
      try {
        await apiRequest(`/api/admin/reviews/${id}`, {
          method: 'PATCH',
          token,
          body: JSON.stringify({ status }),
        });
        onNotify(`Review marked ${status}`);
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Moderation failed.');
      }
    };
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Reviews &amp; Ratings Moderation ({reviews.length})</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <div key={r.id} className={cardCls}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-sm">{r.customerName}</p>
                  <p className="text-xs text-neutral-500">{r.dishName}</p>
                </div>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                  <Star className="h-3 w-3 fill-current" /> {r.rating}
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">“{r.comment}”</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-semibold capitalize dark:bg-neutral-800">
                  {r.status}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => moderate(r.id, 'published')}
                    className="rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-semibold text-white cursor-pointer"
                  >
                    Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => moderate(r.id, 'hidden')}
                    className="rounded-full border border-neutral-200 px-3 py-1 text-[10px] cursor-pointer dark:border-neutral-700"
                  >
                    Hide
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Coupons
  if (tab === 'coupons') {
    const createCoupon = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        await apiRequest('/api/admin/coupons', {
          method: 'POST',
          token,
          body: JSON.stringify({
            ...newCoupon,
            value: Number(newCoupon.value),
            minOrder: Number(newCoupon.minOrder),
          }),
        });
        setNewCoupon({ ...newCoupon, code: '', description: '' });
        onNotify('Coupon created & live at checkout');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Coupon creation failed.');
      }
    };
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Coupon Management</h2>
        <form onSubmit={createCoupon} className={`${cardCls} grid grid-cols-1 gap-3 sm:grid-cols-6 items-end`}>
          <input
            required
            placeholder="CODE20"
            value={newCoupon.code}
            onChange={(e) => setNewCoupon((c) => ({ ...c, code: e.target.value.toUpperCase() }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
          />
          <input
            required
            placeholder="Description"
            value={newCoupon.description}
            onChange={(e) => setNewCoupon((c) => ({ ...c, description: e.target.value }))}
            className="sm:col-span-2 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <select
            value={newCoupon.discountType}
            onChange={(e) => setNewCoupon((c) => ({ ...c, discountType: e.target.value as 'percent' | 'fixed' }))}
            className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
          >
            <option value="percent">% Off</option>
            <option value="fixed">Fixed {sym}</option>
          </select>
          <input
            type="number"
            min={1}
            value={newCoupon.value}
            onChange={(e) => setNewCoupon((c) => ({ ...c, value: Number(e.target.value) }))}
            className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
          />
          <button
            type="submit"
            className="rounded-full bg-neutral-900 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
          >
            + Create
          </button>
        </form>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {coupons.map((c) => (
            <div key={c.id} className={cardCls}>
              <div className="flex items-start justify-between">
                <p className="font-mono-tabular text-base font-bold">{c.code}</p>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/coupons/${c.id}`, {
                      method: 'PATCH',
                      token,
                      body: JSON.stringify({ active: !c.active }),
                    });
                    onRefresh();
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                    c.active ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-neutral-500">{c.description}</p>
              <p className="mt-3 text-xs font-mono-tabular">
                Value: {c.discountType === 'percent' ? `${c.value}%` : formatMoney(c.value, sym)} · Min {formatMoney(c.minOrder, sym)}
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Used {c.usageCount}× · Exp {c.expiresAt}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiRequest(`/api/admin/coupons/${c.id}`, { method: 'DELETE', token });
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
      </div>
    );
  }

  // Promotions & Banners
  if (tab === 'promotions') {
    const saveBanner = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!bannerDraft) return;
      try {
        await apiRequest(`/api/admin/banners/${bannerDraft.id}`, {
          method: 'PUT',
          token,
          body: JSON.stringify({
            title: bannerDraft.title,
            subtitle: bannerDraft.subtitle,
            code: bannerDraft.code,
            active: bannerDraft.active,
          }),
        });
        onNotify('Homepage announcement banner updated');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save banner.');
      }
    };
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Homepage Promotional Banner</h2>
        {bannerDraft && (
          <form onSubmit={saveBanner} className={`${cardCls} max-w-2xl space-y-4`}>
            <div>
              <label className="text-xs text-neutral-500">Banner Title</label>
              <input
                value={bannerDraft.title}
                onChange={(e) => setBannerDraft({ ...bannerDraft, title: e.target.value })}
                className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
              />
            </div>
            <div>
              <label className="text-xs text-neutral-500">Subtitle</label>
              <input
                value={bannerDraft.subtitle}
                onChange={(e) => setBannerDraft({ ...bannerDraft, subtitle: e.target.value })}
                className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-700 dark:bg-transparent"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-neutral-500">Promo Code</label>
                <input
                  value={bannerDraft.code || ''}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, code: e.target.value.toUpperCase() })}
                  className="mt-1 w-full rounded-full border border-neutral-200 px-4 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
                />
              </div>
              <label className="flex items-center gap-2 pt-6 text-xs">
                <input
                  type="checkbox"
                  checked={bannerDraft.active}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, active: e.target.checked })}
                />
                Show on live homepage
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-6 py-2.5 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" /> Save Banner
            </button>
          </form>
        )}
      </div>
    );
  }

  // Loyalty Program
  if (tab === 'loyalty') {
    const saveLoyalty = async () => {
      try {
        await apiRequest('/api/admin/settings', {
          method: 'PUT',
          token,
          body: JSON.stringify({ ...settings, loyaltyPointsPerDollar: Number(loyaltyRate) }),
        });
        onNotify('Loyalty rate updated');
        onRefresh();
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Failed to save loyalty settings.');
      }
    };
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Loyalty Program Configuration</h2>
        <div className={`${cardCls} max-w-xl space-y-4`}>
          <p className="text-xs text-neutral-500">
            Configure points earned per {sym}1 spent across customer accounts.
          </p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={0}
              max={50}
              value={loyaltyRate}
              onChange={(e) => setLoyaltyRate(Number(e.target.value))}
              className="w-28 rounded-full border border-neutral-200 px-4 py-2 text-sm font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
            />
            <span className="text-xs text-neutral-500">points per {sym}1 spent</span>
          </div>
          <button
            type="button"
            onClick={saveLoyalty}
            className="rounded-full bg-neutral-900 px-6 py-2 text-xs font-semibold text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
          >
            Save Loyalty Rules
          </button>
        </div>
      </div>
    );
  }

  // Newsletter
  if (tab === 'newsletter') {
    return (
      <div className="space-y-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Mail className="h-5 w-5 text-teal-600" />
          Newsletter Subscribers ({subscribers.length})
        </h2>
        <div className={cardCls}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-neutral-200 text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Segment</th>
                  <th className="py-2 pr-3">Subscribed</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-3 font-medium">{s.email}</td>
                    <td className="py-3 pr-3">{s.segment}</td>
                    <td className="py-3 pr-3 font-mono-tabular text-neutral-500">{s.subscribedAt.slice(0, 10)}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/newsletter/${s.id}`, { method: 'DELETE', token });
                          onRefresh();
                        }}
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

  // Campaign Management (tracks only real persisted impressions/clicks/conversions)
  const createCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/campaigns', {
        method: 'POST',
        token,
        body: JSON.stringify({ ...newCampaign, budget: Number(newCampaign.budget) }),
      });
      setNewCampaign({ ...newCampaign, name: '', couponCode: '' });
      onNotify('Campaign created');
      onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Campaign creation failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Campaign Management</h2>
        <p className="text-xs text-neutral-500">
          Impressions, clicks, and conversions reflect only real tracked events from the storefront.
        </p>
      </div>
      <form onSubmit={createCampaign} className={`${cardCls} grid grid-cols-1 gap-3 sm:grid-cols-5 items-end`}>
        <input
          required
          placeholder="Campaign name"
          value={newCampaign.name}
          onChange={(e) => setNewCampaign((c) => ({ ...c, name: e.target.value }))}
          className="sm:col-span-2 rounded-full border border-neutral-200 px-3.5 py-2 text-xs dark:border-neutral-700 dark:bg-transparent"
        />
        <select
          value={newCampaign.channel}
          onChange={(e) => setNewCampaign((c) => ({ ...c, channel: e.target.value as Campaign['channel'] }))}
          className="rounded-full border border-neutral-200 bg-transparent px-3 py-2 text-xs dark:border-neutral-700 dark:bg-[#14191c]"
        >
          <option>Homepage</option>
          <option>Email</option>
          <option>Newsletter</option>
          <option>Social</option>
        </select>
        <input
          placeholder="Coupon code"
          value={newCampaign.couponCode}
          onChange={(e) => setNewCampaign((c) => ({ ...c, couponCode: e.target.value.toUpperCase() }))}
          className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-mono-tabular dark:border-neutral-700 dark:bg-transparent"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-full bg-neutral-900 py-2 text-xs font-medium text-white dark:bg-neutral-100 dark:text-neutral-900 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Launch
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {campaigns.map((c) => (
          <div key={c.id} className={cardCls}>
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-sm">{c.name}</p>
                <p className="text-xs text-neutral-500">{c.channel} · {c.startDate} → {c.endDate}</p>
              </div>
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                {c.status}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-[12px] bg-neutral-50 p-2.5 dark:bg-neutral-900/60">
                <p className="font-mono-tabular font-semibold">{c.impressions}</p>
                <p className="text-[10px] text-neutral-500">Impressions</p>
              </div>
              <div className="rounded-[12px] bg-neutral-50 p-2.5 dark:bg-neutral-900/60">
                <p className="font-mono-tabular font-semibold">{c.clicks}</p>
                <p className="text-[10px] text-neutral-500">Clicks</p>
              </div>
              <div className="rounded-[12px] bg-neutral-50 p-2.5 dark:bg-neutral-900/60">
                <p className="font-mono-tabular font-semibold">{c.conversions}</p>
                <p className="text-[10px] text-neutral-500">Conversions</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
