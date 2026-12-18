import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CmsConfig, CmsPage, RestaurantSettings } from '../types';
import { GalleryCard } from './cards/CardSystem';

interface DynamicPageViewProps {
  page: CmsPage;
  cms: CmsConfig;
  settings: RestaurantSettings;
  onNavigate: (target: string) => void;
}

/**
 * Renders any CMS-managed or custom admin-created page dynamically
 * using strictly circular, organic, and soft rounded geometry.
 */
export const DynamicPageView: React.FC<DynamicPageViewProps> = ({
  page,
  cms,
  settings,
  onNavigate,
}) => {
  const galleryItems = cms.gallery.filter((g) => g.visible).sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-24 sm:px-8 lg:px-12 lg:pt-32">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </button>

      <div
        className={
          page.layout === 'centered'
            ? 'mx-auto max-w-3xl text-center'
            : 'grid grid-cols-1 gap-10 lg:grid-cols-12 items-center'
        }
      >
        <div className={page.layout === 'centered' ? '' : 'lg:col-span-7'}>
          <span className="inline-flex rounded-full bg-[var(--accent-tint)] px-4 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--accent-primary)]">
            {settings.chineseName} · {page.title}
          </span>
          <h1
            className="mt-4 font-display text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] font-normal text-[var(--ink-primary)]"
            style={{ textWrap: 'balance' }}
          >
            {page.heroTitle}
          </h1>
          <p className="mt-4 text-base leading-[1.72] text-[var(--ink-secondary)]">
            {page.heroSubtitle}
          </p>
        </div>

        {page.layout !== 'centered' && page.heroImageUrl && (
          <div className="lg:col-span-5 flex justify-center">
            <div className="rounded-full border border-dashed border-[var(--border-strong)] p-3 w-full max-w-[380px]">
              <img
                src={page.heroImageUrl}
                alt={page.title}
                referrerPolicy="no-referrer"
                className="aspect-square w-full rounded-full object-cover shadow-xl"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main dynamic CMS body card */}
      <div className="mt-14 rounded-[36px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 sm:p-12">
        <p className="max-w-3xl whitespace-pre-line text-[15px] leading-[1.85] text-[var(--ink-secondary)]">
          {page.bodyText}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            <span>Explore Menu</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reserve')}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-2.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            <span>Reserve a Table</span>
          </button>
        </div>
      </div>

      {page.slug === 'gallery' && galleryItems.length > 0 && (
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
          {galleryItems.map((item, idx) => (
            <GalleryCard
              key={item.id}
              src={item.src}
              caption={item.caption}
              index={idx}
              shape={item.shape}
            />
          ))}
        </div>
      )}

      {page.slug === 'contact' && (
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">Address</p>
            <p className="mt-2 text-sm text-[var(--ink-primary)]">{settings.address}</p>
            <p className="text-sm text-[var(--ink-secondary)]">{settings.city}</p>
          </div>
          <div className="rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">Concierge</p>
            <p className="mt-2 text-sm text-[var(--ink-primary)]">{settings.phone}</p>
            <p className="text-sm text-[var(--ink-secondary)]">{settings.email}</p>
          </div>
          <div className="rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">Hours</p>
            <ul className="mt-2 space-y-1 text-xs text-[var(--ink-secondary)]">
              {settings.openingHours.map((h) => (
                <li key={h.day}>
                  <span className="font-medium text-[var(--ink-primary)]">{h.day}:</span> {h.hours}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
