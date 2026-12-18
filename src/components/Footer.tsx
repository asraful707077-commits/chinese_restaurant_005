import React, { useState } from 'react';
import { Check, Send } from 'lucide-react';
import type { CmsConfig, RestaurantSettings } from '../types';
import { apiRequest } from '../lib/api';
import { AtmosphereSelector } from './AtmosphereSelector';
import type { ActiveRoute } from './Navbar';

interface FooterProps {
  settings: RestaurantSettings;
  cms?: CmsConfig;
  onNavigate: (route: ActiveRoute, categoryId?: string, pageSlug?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, cms, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState('');

  const footerCfg = cms?.footer;
  const handleLink = (target: string) => {
    if (target.startsWith('page:')) {
      onNavigate('page', undefined, target.slice(5));
    } else if (target === 'home' || target === 'menu' || target === 'story' || target === 'reserve' || target === 'account' || target === 'admin') {
      onNavigate(target as ActiveRoute);
    } else {
      onNavigate('page', undefined, target);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    try {
      await apiRequest('/api/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Subscription failed.');
    }
  };

  return (
    <footer className="mt-8 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 pt-16 pb-24 sm:pb-14 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-medium text-[var(--ink-primary)]">
                {cms?.header.logoText || settings.name}
              </span>
              <span className="font-sc text-lg text-[var(--ink-muted)]">
                {cms?.header.chineseName || settings.chineseName}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-[1.7] text-[var(--ink-secondary)]">
              {footerCfg?.description || `${settings.tagline}. ${settings.address}, ${settings.city}.`}
            </p>
            <div className="mt-6">
              <AtmosphereSelector compact />
            </div>
          </div>

          {(footerCfg?.columns || [
            {
              id: 'explore',
              title: 'Explore',
              links: [
                { label: 'Home', target: 'home' },
                { label: 'Seasonal Menu', target: 'menu' },
                { label: 'Our Story', target: 'story' },
                { label: 'Reservations', target: 'reserve' },
              ],
            },
          ]).slice(0, 2).map((col) => (
            <div key={col.id} className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink-secondary)]">
                {col.links.map((lnk) => (
                  <li key={`${col.id}-${lnk.label}`}>
                    <button
                      type="button"
                      onClick={() => handleLink(lnk.target)}
                      className="hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                    >
                      {lnk.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-muted)]">
              Concierge &amp; Journal
            </p>
            <p className="mt-4 text-sm text-[var(--ink-secondary)]">{settings.phone} · {settings.email}</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{settings.address}, {settings.city}</p>

            {(footerCfg?.showNewsletter ?? true) && (
              <div className="mt-5">
                {subscribed ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-tint)] px-4 py-2 text-xs font-medium text-[var(--accent-primary)]">
                    <Check className="h-3.5 w-3.5" />
                    <span>Subscribed to seasonal invitations.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex items-center gap-2 max-w-sm">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email for seasonal notes..."
                      className="flex-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                    <button
                      type="submit"
                      aria-label="Subscribe to newsletter"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
                {subError && <p className="mt-1.5 text-[11px] text-rose-600">{subError}</p>}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[var(--ink-muted)]">
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="hover:text-[var(--accent-primary)] cursor-pointer"
              >
                Guest Account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-primary)] cursor-pointer"
              >
                Management Studio
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>{footerCfg?.copyright || `© ${new Date().getFullYear()} ${settings.name} Dining Group. All rights reserved.`}</p>
          <div className="flex flex-wrap items-center gap-4">
            {(footerCfg?.showPaymentIcons ?? true) && (
              <div className="flex items-center gap-1.5 text-[10px] font-medium">
                {['Visa', 'Mastercard', 'Amex', 'Apple Pay'].map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-0.5"
                  >
                    {p}
                  </span>
                ))}
              </div>
            )}
            <span>Jackson Square · San Francisco</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
