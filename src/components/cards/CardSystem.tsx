import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Eye,
  Flame,
  Heart,
  Leaf,
  Plus,
  Star,
} from 'lucide-react';
import type { Product, RestaurantSettings } from '../../types';
import { formatMoney } from '../../lib/api';
import { getDishMeta } from '../../lib/dishMeta';
import { DishVisual, type VisualShape } from '../DishVisual';

/* ============================================================================
   1. SIGNATURE FOOD CARD
   Rich circular/organic visual with overlapping circular rating & discount
   badges, current + original price, prep time, spice, dietary tags, quick view
   and circular favorite + add-to-cart controls.
   ========================================================================== */
export const SignatureFoodCard: React.FC<{
  dish: Product;
  settings: RestaurantSettings;
  isFavorite: boolean;
  shape?: VisualShape;
  onToggleFavorite: (id: string) => void;
  onSelect: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
}> = ({ dish, settings, isFavorite, shape = 'circle', onToggleFavorite, onSelect, onQuickAdd }) => {
  const meta = getDishMeta(dish);
  const sym = settings.currencySymbol;
  const isCircle = shape === 'circle';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col rounded-[36px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 transition-all duration-300 hover:border-[var(--accent-primary)] hover:shadow-xl"
    >
      {/* Visual Area with layered circular badges */}
      <div className="relative mx-auto w-full max-w-[290px]">
        <button
          type="button"
          onClick={() => onSelect(dish)}
          className="block w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-full"
        >
          <div className={isCircle ? 'rounded-full p-2 border border-dashed border-[var(--border-strong)] transition-transform duration-500 group-hover:scale-[1.02]' : ''}>
            <DishVisual
              dish={dish}
              aspectClass={isCircle ? 'aspect-square' : 'aspect-[4/4.3]'}
              shape={shape}
            />
          </div>
        </button>

        {/* Overlapping Circular Discount Badge */}
        {meta.discountPct ? (
          <div className="pointer-events-none absolute top-1 left-1 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] shadow-lg leading-none">
            <span className="font-mono-tabular text-xs font-bold">-{meta.discountPct}%</span>
            <span className="text-[9px] opacity-85 mt-0.5">Save</span>
          </div>
        ) : meta.popularityLabel ? (
          <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-[var(--bg-elevated)]/95 border border-[var(--border-hairline)] px-3 py-1 text-[10px] font-semibold text-[var(--accent-primary)] shadow-xs backdrop-blur-sm">
            {meta.popularityLabel}
          </span>
        ) : null}

        {/* Floating Circular Rating Medallion */}
        <div className="pointer-events-none absolute -bottom-2 left-4 flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 shadow-md">
          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
          <span className="font-mono-tabular text-xs font-semibold text-[var(--ink-primary)]">{meta.rating}</span>
          <span className="font-mono-tabular text-[10px] text-[var(--ink-muted)]">({meta.reviewCount})</span>
        </div>

        {/* Circular Favorite Action */}
        <button
          type="button"
          onClick={() => onToggleFavorite(dish.id)}
          aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
          className="absolute top-2 right-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/95 text-[var(--ink-primary)] shadow-sm transition-all hover:scale-110 hover:text-[var(--accent-primary)] cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current text-[var(--accent-primary)]' : ''}`} />
        </button>

        {/* Floating Circular Quick-View */}
        <button
          type="button"
          onClick={() => onSelect(dish)}
          aria-label={`Quick view ${dish.name}`}
          className="absolute right-2 bottom-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/95 text-[var(--ink-primary)] shadow-sm opacity-90 transition-all hover:scale-110 hover:bg-[var(--ink-primary)] hover:text-[var(--bg-canvas)] cursor-pointer"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      {/* Informative Body */}
      <div className="mt-7 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
          <span className="font-sc text-xs text-[var(--accent-primary)]">{dish.chineseName}</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular">
            <Clock className="h-3 w-3" />
            {dish.prepMinutes}m
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(dish)}
          className="mt-1.5 text-left font-display text-2xl leading-snug font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          {dish.name}
        </button>

        <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-[1.6] text-[var(--ink-secondary)]">
          {dish.description}
        </p>

        {/* Dietary, Veg & Spice indicator strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
          <span className={`inline-flex items-center gap-1 font-medium ${meta.isVeg ? 'text-emerald-700 dark:text-emerald-400' : 'text-[var(--ink-secondary)]'}`}>
            <Leaf className="h-3 w-3" />
            {meta.isVeg ? 'Vegetarian' : 'Non-Veg'}
          </span>
          {dish.spiceLevel > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 text-[var(--accent-primary)]">
                {Array.from({ length: dish.spiceLevel }).map((_, i) => (
                  <Flame key={i} className="h-3 w-3" />
                ))}
              </span>
            </>
          )}
          {dish.dietaryTags.slice(0, 2).map((tag) => (
            <React.Fragment key={tag}>
              <span aria-hidden="true">·</span>
              <span>{tag}</span>
            </React.Fragment>
          ))}
        </div>

        {/* Footer: Pricing + Circular Add CTA */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 mt-5">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-tabular text-lg font-semibold text-[var(--ink-primary)]">
              {formatMoney(dish.price, sym)}
            </span>
            {meta.originalPrice && meta.originalPrice > dish.price && (
              <span className="font-mono-tabular text-xs text-[var(--ink-muted)] line-through">
                {formatMoney(meta.originalPrice, sym)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!dish.available}
            onClick={() => onQuickAdd(dish)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] pl-4 pr-2 py-2 text-xs font-semibold text-[var(--accent-on-primary)] transition-transform hover:scale-[1.03] disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <span>Add</span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
              <Plus className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};

/* ============================================================================
   2. EDITORIAL FEATURED FOOD CARD
   Large asymmetric spread for chef's flagship dishes with concentric rings,
   flavor profile, main ingredients, technique, rating, and CTA.
   ========================================================================== */
export const EditorialFeaturedCard: React.FC<{
  dish: Product;
  settings: RestaurantSettings;
  onSelect: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
}> = ({ dish, settings, onSelect, onQuickAdd }) => {
  const meta = getDishMeta(dish);
  const sym = settings.currencySymbol;

  return (
    <article className="relative overflow-hidden rounded-[44px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-10 lg:p-12">
      <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="relative w-full max-w-[360px]">
            {/* Complete nested concentric full circles */}
            <div className="rounded-full border border-dashed border-[var(--border-strong)]/80 p-3">
              <div className="rounded-full border border-[var(--border-strong)] p-2.5">
                <button type="button" onClick={() => onSelect(dish)} className="block w-full cursor-pointer group">
                  <DishVisual dish={dish} aspectClass="aspect-square" shape="circle" />
                </button>
              </div>
            </div>

            {/* Overlapping Circular Chef Recommendation Seal */}
            <div className="absolute -bottom-3 -right-2 flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-center p-2 shadow-xl">
              <span className="font-sc text-[11px] opacity-90">主厨荐</span>
              <span className="text-[10px] font-semibold leading-tight mt-0.5">Chef’s Pick</span>
              <span className="font-mono-tabular text-[11px] mt-0.5 flex items-center gap-0.5">
                <Star className="h-2.5 w-2.5 fill-current" />
                {meta.rating}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
            <span className="rounded-full bg-[var(--bg-elevated)] px-3.5 py-1 font-medium text-[var(--accent-primary)]">
              Featured Creation
            </span>
            <span>·</span>
            <span className="font-sc">{dish.chineseName}</span>
            <span>·</span>
            <span className="font-mono-tabular">{meta.reviewCount} reviews</span>
          </div>

          <h3 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05] font-normal text-[var(--ink-primary)]">
            {dish.name}
          </h3>

          <p className="mt-3 text-[15px] leading-[1.72] text-[var(--ink-secondary)] max-w-2xl">
            {dish.description}
          </p>

          {/* Structured culinary metadata grid */}
          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[var(--border-hairline)] py-5 sm:grid-cols-3 text-xs">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">Technique</dt>
              <dd className="mt-1 font-medium text-[var(--ink-primary)]">{meta.technique}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">Flavor Profile</dt>
              <dd className="mt-1 font-medium text-[var(--ink-primary)]">{meta.flavorProfile.join(' · ')}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">Key Ingredients</dt>
              <dd className="mt-1 font-medium text-[var(--ink-primary)]">{dish.ingredients.slice(0, 3).join(', ')}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono-tabular text-2xl font-semibold text-[var(--ink-primary)]">
                {formatMoney(dish.price, sym)}
              </span>
              {meta.originalPrice && (
                <span className="font-mono-tabular text-sm text-[var(--ink-muted)] line-through">
                  {formatMoney(meta.originalPrice, sym)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelect(dish)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-3 text-xs font-semibold text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
            >
              <span>View Dish Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onQuickAdd(dish)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-3 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Quick Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

/* ============================================================================
   3. COMPACT MENU CARD
   Space-efficient horizontal card with circular photo, description, price,
   prep time, spice, veg/non-veg indicator, availability, and circular add btn.
   ========================================================================== */
export const CompactMenuCard: React.FC<{
  dish: Product;
  settings: RestaurantSettings;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (dish: Product) => void;
  onQuickAdd: (dish: Product) => void;
}> = ({ dish, settings, isFavorite, onToggleFavorite, onSelect, onQuickAdd }) => {
  const meta = getDishMeta(dish);

  return (
    <article className="group flex items-center gap-4 rounded-[28px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5 sm:p-4 transition-all hover:border-[var(--accent-primary)] hover:shadow-md">
      <button type="button" onClick={() => onSelect(dish)} className="shrink-0 cursor-pointer">
        <DishVisual dish={dish} aspectClass="h-20 w-20 sm:h-24 sm:w-24" shape="circle" showSeal={false} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onSelect(dish)}
              className="block truncate text-left font-display text-lg sm:text-xl font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
            >
              {dish.name}
            </button>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-muted)] mt-0.5">
              <span className="font-sc">{dish.chineseName}</span>
              <span>·</span>
              <span className={meta.isVeg ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>
                {meta.isVeg ? 'Veg' : 'Non-Veg'}
              </span>
              <span>·</span>
              <span className="font-mono-tabular">{dish.prepMinutes}m</span>
              {dish.spiceLevel > 0 && (
                <>
                  <span>·</span>
                  <span className="inline-flex text-[var(--accent-primary)]">
                    {Array.from({ length: dish.spiceLevel }).map((_, i) => (
                      <Flame key={i} className="h-3 w-3" />
                    ))}
                  </span>
                </>
              )}
            </div>
          </div>
          <span className="font-mono-tabular text-sm font-semibold text-[var(--ink-primary)] shrink-0">
            {formatMoney(dish.price, settings.currencySymbol)}
          </span>
        </div>

        <p className="mt-1.5 line-clamp-1 text-xs text-[var(--ink-secondary)]">{dish.description}</p>

        <div className="mt-2.5 flex items-center justify-between">
          <span className="text-[11px] text-[var(--ink-muted)]">
            {dish.available ? 'Available today' : 'Sold out'} · ★ {meta.rating}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(dish.id)}
              aria-label="Toggle favorite"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current text-[var(--accent-primary)]' : ''}`} />
            </button>
            <button
              type="button"
              disabled={!dish.available}
              onClick={() => onQuickAdd(dish)}
              aria-label={`Add ${dish.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] transition-transform hover:scale-110 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

/* ============================================================================
   4. PROMOTIONAL CARD
   Circular discount medallion, campaign details, validity, copyable code.
   ========================================================================== */
export const PromotionalCard: React.FC<{
  title: string;
  description: string;
  discountBadge: string;
  discountSub: string;
  code: string;
  validity: string;
  appliesTo: string;
  terms: string;
  onUse: () => void;
}> = ({ title, description, discountBadge, discountSub, code, validity, appliesTo, terms, onUse }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-[36px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-7 transition-all hover:border-[var(--accent-primary)] hover:shadow-lg">
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
            {validity}
          </p>
          <h3 className="mt-2 font-display text-2xl sm:text-[26px] font-medium leading-tight text-[var(--ink-primary)]">
            {title}
          </h3>
        </div>

        {/* Complete Concentric Circular Discount Medallion */}
        <div className="shrink-0 rounded-full border border-dashed border-[var(--accent-primary)]/45 p-1.5">
          <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)] leading-none shadow-md">
            <span className="font-mono-tabular text-base font-bold">{discountBadge}</span>
            <span className="text-[9px] mt-0.5 uppercase tracking-wider opacity-90">{discountSub}</span>
          </div>
        </div>
      </div>

      <p className="relative mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">{description}</p>

      <div className="relative mt-4 text-[11px] text-[var(--ink-muted)]">
        <p><strong className="text-[var(--ink-primary)]">Applies to:</strong> {appliesTo}</p>
        <p className="mt-0.5">{terms}</p>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-full border border-dashed border-[var(--accent-primary)] bg-[var(--accent-tint)] px-4 py-1.5 font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : code}</span>
        </button>

        <button
          type="button"
          onClick={onUse}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
        >
          <span>Order Now</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};

/* ============================================================================
   5. EXPERIENCE CARD
   Dining, Private Salon, Tea Counter, Takeaway & Delivery experiences.
   ========================================================================== */
export const ExperienceCard: React.FC<{
  title: string;
  chineseLabel: string;
  description: string;
  detail: string;
  imageUrl: string;
  ctaLabel: string;
  shape?: 'circle' | 'rounded' | 'leaf';
  onAction: () => void;
}> = ({ title, chineseLabel, description, detail, imageUrl, ctaLabel, shape = 'circle', onAction }) => (
  <article className="group flex flex-col rounded-[34px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 transition-all hover:border-[var(--accent-primary)] hover:shadow-lg">
    <div
      className={`overflow-hidden bg-[var(--bg-surface)] ${
        shape === 'circle'
          ? 'aspect-square w-36 mx-auto my-2 rounded-full'
          : shape === 'rounded'
          ? 'aspect-[4/3] rounded-[24px]'
          : 'aspect-[4/3] rounded-[36px_12px_36px_12px]'
      }`}
    >
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        loading="lazy"
      />
    </div>
    <div className={`mt-5 flex flex-1 flex-col ${shape === 'circle' ? 'text-center items-center' : ''}`}>
      <span className="font-sc text-xs text-[var(--accent-primary)]">{chineseLabel}</span>
      <h3 className="mt-1 font-display text-2xl font-medium text-[var(--ink-primary)]">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">{description}</p>
      <p className="mt-2 font-mono-tabular text-[11px] text-[var(--ink-muted)]">{detail}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline underline-offset-4 cursor-pointer"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  </article>
);

/* ============================================================================
   6. TESTIMONIAL CARD
   Rich guest review card with circular monogram avatar, stars, date,
   ordered dish, and verified label.
   ========================================================================== */
export const TestimonialCard: React.FC<{
  quote: string;
  author: string;
  role: string;
  orderedDish: string;
  date: string;
  rating: number;
  verified?: boolean;
  variant?: number;
}> = ({ quote, author, role, orderedDish, date, rating, verified = true, variant = 0 }) => {
  const initials = author
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <figure
      className={`flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-7 transition-all hover:shadow-md ${
        variant === 1
          ? 'rounded-[40px]'
          : variant === 0
          ? 'rounded-[40px_14px_40px_14px]'
          : 'rounded-[14px_40px_14px_40px]'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 text-amber-500">
            {Array.from({ length: rating }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
          <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">{date}</span>
        </div>

        <blockquote className="mt-4 font-display text-xl leading-[1.5] italic text-[var(--ink-primary)]">
          “{quote}”
        </blockquote>
      </div>

      <figcaption className="mt-6 flex items-center gap-3.5 border-t border-[var(--border-hairline)] pt-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] font-display text-base font-medium text-[var(--accent-on-primary)]">
          {initials}
        </div>
        <div className="min-w-0 flex-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[var(--ink-primary)]">{author}</span>
            {verified && (
              <span className="text-[10px] font-medium text-[var(--accent-primary)]">· Verified Guest</span>
            )}
          </div>
          <p className="truncate text-[var(--ink-muted)]">{role}</p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">Ordered: {orderedDish}</p>
        </div>
      </figcaption>
    </figure>
  );
};

/* ============================================================================
   7. CHEF PROFILE CARD
   Large circular portrait nested in concentric rings with specialization bio.
   ========================================================================== */
export const ChefProfileCard: React.FC<{
  name: string;
  title: string;
  experience: string;
  specialization: string;
  signatureDish: string;
  bio: string;
  imageUrl: string;
  onAction: () => void;
}> = ({ name, title, experience, specialization, signatureDish, bio, imageUrl, onAction }) => (
  <article className="relative overflow-hidden rounded-[44px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 sm:p-10">
    <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-center">
      <div className="md:col-span-5 flex justify-center">
        <div className="relative flex items-center justify-center">
          <div className="h-64 w-64 sm:h-72 sm:w-72 concentric-ring p-3">
            <div className="h-full w-full concentric-ring p-2.5">
              <img
                src={imageUrl}
                alt={name}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-full object-cover shadow-xl"
              />
            </div>
          </div>
          <div className="absolute -bottom-1 rounded-full bg-[var(--accent-primary)] px-4 py-1 text-[11px] font-semibold text-[var(--accent-on-primary)] shadow-md">
            {experience}
          </div>
        </div>
      </div>

      <div className="md:col-span-7">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent-primary)]">
          {title}
        </p>
        <h3 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[var(--ink-primary)]">
          {name}
        </h3>
        <p className="mt-3 text-sm leading-[1.75] text-[var(--ink-secondary)] max-w-xl">{bio}</p>

        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 border-y border-[var(--border-hairline)] py-4 text-xs">
          <div>
            <dt className="text-[var(--ink-muted)]">Specialization</dt>
            <dd className="mt-1 font-medium text-[var(--ink-primary)]">{specialization}</dd>
          </div>
          <div>
            <dt className="text-[var(--ink-muted)]">Signature Creation</dt>
            <dd className="mt-1 font-medium text-[var(--ink-primary)]">{signatureDish}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-semibold text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
        >
          <span>Reserve Chef’s Table</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  </article>
);

/* ============================================================================
   8. GALLERY CARD
   Mixed circular, rounded, and asymmetric organic gallery frame with caption reveal.
   ========================================================================== */
export const GalleryCard: React.FC<{
  src: string;
  caption: string;
  index: number;
  shape?: 'circle' | 'rounded' | 'leaf';
}> = ({ src, caption, index, shape = 'leaf' }) => (
  <motion.figure
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ delay: index * 0.06, duration: 0.55 }}
    className="group"
  >
    <div
      className={`overflow-hidden bg-[var(--bg-surface)] ${
        shape === 'circle'
          ? 'aspect-square rounded-full mx-auto max-w-[380px] p-2.5 border border-[var(--border-hairline)]'
          : shape === 'rounded'
          ? 'aspect-[4/3.6] rounded-[28px]'
          : 'aspect-[16/10] rounded-[42px_14px_42px_14px]'
      }`}
    >
      <img
        src={src}
        alt={caption}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
          shape === 'circle' ? 'rounded-full' : ''
        }`}
        loading="lazy"
      />
    </div>
    <figcaption
      className={`mt-3 font-display text-sm italic text-[var(--ink-muted)] px-2 ${
        shape === 'circle' ? 'text-center' : ''
      }`}
    >
      Fig. {index + 1} — {caption}
    </figcaption>
  </motion.figure>
);
